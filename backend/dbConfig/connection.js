const mongoose = require("mongoose");
const { TRANSACTION_DB_NAME } = require("../utils/stringConstants");
const { getOpsSecrets } = require("../utils/opsSecrets");
require('dotenv').config()

let milestoneDbConnection = null;
let mniveshDbConnection = null;

const connetToTransactionsDb = async () => {
  const { MONGO_URI } = getOpsSecrets();
  try {
    // const connect = await mongoose.connect(`${process.env.MONGO_URI}/${TRANSACTION_DB_NAME}`)
    const connect = await mongoose.connect(`${MONGO_URI}/${TRANSACTION_DB_NAME}`)
    if (connect) {
      console.log("Connected to MfTransactions DB");
    }
    else {
      throw new Error("MfTransactions DB connection failed")
    }
  } catch (error) {
    console.log("MfTransactions DB connection failed: ", error.message);
    process.exit(1);
  }
}

const connectToMilestoneDB = () => {
  const { MONGO_URI } = getOpsSecrets();

  try {
    if (!milestoneDbConnection) {
      // milestoneDbConnection = mongoose.createConnection(`${process.env.MONGO_URI}/Milestone`);
      milestoneDbConnection = mongoose.createConnection(`${MONGO_URI}/Milestone`);
      milestoneDbConnection.on('connected', async () => {
        console.log('Connected to Milestone DB')
        // const collections = await milestoneDbConnection.listCollections()
        // console.log('collections ', collections)
      })
    }
    return milestoneDbConnection;
  } catch (error) {
    console.error('Milestone DB connection failed: ', error.message)
    process.exit(1)
  }
};


module.exports = { connetToTransactionsDb, connectToMilestoneDB };