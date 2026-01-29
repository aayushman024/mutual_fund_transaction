const axios = require("axios");

let cachedSecrets = null;

async function loadOpsSecrets() {
  if (cachedSecrets) return cachedSecrets;

  console.log("🔐 [OPS] Fetching secrets from Central Command...");

  try {
    const response = await axios.post(
      `http://localhost:5000/auth/secrets`,
      {
        secrets: [
          "OPS_PORT",
          "MONGO_URI",
          "ALLOWED_ORIGINS",
          "ZOHO_CLIENT_ID",
          "ZOHO_CLIENT_SECRET",
          "EXPRESS_SESSION_SECRET",
          "KYC_STATUS_API_URL",
          "VITE_SAVED_FILTER_LIMIT",
        ],
      },
      {
        headers: {
          "x-service-token": process.env.OPS_SERVICE_TOKEN,
        },
        timeout: 5000, // ⏱ fail fast
      }
    );

    cachedSecrets = response.data;

    console.log("✅ [OPS] Secrets loaded successfully");
    return cachedSecrets;

  } catch (err) {
    console.error("❌ [OPS] Failed to load secrets from Central Command");

    if (err.response) {
      console.error("Status:", err.response.status);
      console.error("Message:", err.response.data);
    } else {
      console.error("Error:", err.message);
    }

    throw new Error("OPS startup failed: unable to load secrets");
  }
}

function getOpsSecrets() {
  if (!cachedSecrets) {
    throw new Error(
      "❌ OPS secrets not loaded yet. Call loadOpsSecrets() during startup."
    );
  }
  return cachedSecrets;
}

module.exports = { loadOpsSecrets, getOpsSecrets };


// const axios = require("axios");

// // loadOpsSecrets()  -> fills the cache once
// // getOpsSecrets()   -> reads from cache

// let cachedOpsSecrets = null;

// /**
//  * Fetch OPS secrets from Central Command
//  * Call this ONCE during app startup
//  */
// async function loadOpsSecrets() {
//   if (cachedOpsSecrets) {
//     return cachedOpsSecrets;
//   }

//   console.log("🔐 [OPS] Fetching secrets from Central Command...");

//   try {
//     const response = await axios.get(
//       "http://localhost:5000/auth/secrets",
//       {
//         headers: {
//           "Content-Type": "application/json",
//           "x-ops-service-token": process.env.OPS_SERVICE_TOKEN,
//         },
//         timeout: 5000, // optional but recommended
//       }
//     );

//     cachedOpsSecrets = response.data;

//     console.log("✅ [OPS] Secrets loaded successfully");

//     return cachedOpsSecrets;
//   } catch (err) {
//     const status = err.response?.status;
//     const message = err.response?.data?.message || err.message;

//     console.error("❌ [OPS] Failed to load secrets", {
//       status,
//       message,
//     });

//     throw new Error(
//       `[OPS] Failed to load secrets: ${status || "NO_RESPONSE"} ${message}`
//     );
//   }
// }

// /**
//  * Safe getter
//  * Use this anywhere AFTER loadOpsSecrets() has run
//  */
// function getOpsSecrets() {
//   if (!cachedOpsSecrets) {
//     throw new Error(
//       "❌ OPS secrets not loaded yet. Call loadOpsSecrets() during startup."
//     );
//   }
//   return cachedOpsSecrets;
// }

// module.exports = {
//   loadOpsSecrets,
//   getOpsSecrets,
// };
