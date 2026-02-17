require("dotenv").config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const { Server } = require("socket.io");
const path = require("path");
// const app = express();
// const port = process.env.PORT || 8000;
const authRoutes = require('./routes/Auth');
const router = require("./routes");
const verifyUser = require("./middlewares/VerifyUser");
const { sendEmailController } = require("./controllers/MailController");
const { loadOpsSecrets } = require("./utils/opsSecrets");
const { connectToMilestoneDB, connetToTransactionsDb } = require("./dbConfig/connection");
const { TRANSACTION_DB_NAME } = require("./utils/stringConstants");

const startServer = async () => {
  console.log("🔐  Central Command...");
  // 🔐 STEP 1: Load secrets FIRST
  const config = await loadOpsSecrets();

  // 🔌 STEP 2: Connect DBs AFTER secrets exist
  const milestoneDbConnection = connectToMilestoneDB();
  await connetToTransactionsDb();

  const app = express();
  const port = config.OPS_PORT;

  // wrap express in http server
  const server = http.createServer(app);

  // Configure --- SESSION --- middleware
  app.use(
    session({
      // secret: process.env.EXPRESS_SESSION_SECRET,
      secret: config.EXPRESS_SESSION_SECRET,
      resave: false,
      saveUninitialized: true,
      store: MongoStore.create({
        mongoUrl: config.MONGO_URI,
        dbName: TRANSACTION_DB_NAME, // database name
        ttl: 24 * 60 * 60, // 1-day session expiration
      }),
      cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 24 * 60 * 60 * 1000,
      },
    })
  );

  // Get allowed origins from environment variable
  // const allowedOrigins = process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : [];
  const allowedOrigins = config.ALLOWED_ORIGINS ? config.ALLOWED_ORIGINS.split(",") : [];


  // CORS configuration
  const corsOptions = {
    origin: (origin, callback) => {
      if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    exposedHeaders: ['Content-Disposition']
  };

  app.use(cors(corsOptions));
  app.use(express.json());

  /* ---------------- SOCKET.IO ---------------- */
  // create socket server
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true
    }
  });

  // Socket connection handler

  io.on("connection", (socket) => {
    console.log("🟢 OPS socket connected:", socket.id);

    socket.on("newTransaction", (payload) => {
      console.log("📥 Received newTransaction from MF");

      // rebroadcast to all frontend clients
      io.emit("newTransaction", payload);
    });

    socket.on("disconnect", () => {
      console.log("🔴 OPS socket disconnected:", socket.id);
    });
  });

  // make io accessible in routes/controllers
  app.set("io", io);

  // app.use(express.static(path.join(__dirname, "../frontend/build")));

  // Middleware to provide db access
  function dbAccess(req, res, next) {
    req.milestoneDb = milestoneDbConnection;
    next();
  }

  app.use(dbAccess); // Use the middleware

  app.use('/auth', authRoutes);
  app.post('/api/send-mail', verifyUser, sendEmailController);

  // Centralized Routes
  app.use('/api', router);

  // wildcard route to serve react using express
  // app.get("*", (_req, res) => {
  //   res.sendFile(path.join(__dirname, "../frontend/build/index.html"));
  // });

  // Start the server and connect to MongoDB
  server.listen(port, async () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

//  SINGLE ENTRY POINT
startServer().catch((err) => {
  console.error("❌ Failed to start server", err);
  process.exit(1);
});