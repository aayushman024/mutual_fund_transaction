
const { default: axios } = require("axios");     
const { getOpsSecrets } = require("../utils/opsSecrets");
require('dotenv').config()


const getKycStatus = async (req, res) => {
  const { KYC_STATUS_API_URL } = getOpsSecrets();
  try {
    const { Pan, detailCheck, detailedOutput } = req.body;
    if (!Pan) {
      return res.status(400).json({ error: "PAN is required" });
    }

    // const response = await axios.post(process.env.KYC_STATUS_API_URL, {
    const response = await axios.post(KYC_STATUS_API_URL, {
      Pan,
      detailCheck,
      detailedOutput
    }, {
      headers: {
        "Content-Type": "application/json"
      }
    });

    // if (response.status !== 200) {
    //   return res.status(response.status).json({ error: "Error fetching KYC status" });
    // }

    res.status(200).json(response.data);
  } catch (error) {
    console.error("Error while getting KYC status", error.message);
    res.status(200).json({ "Status": "KYC Rejected" });
  }
};

// temporary 
const addNfoSchemeToSchemes = async (req, res) => {
  const { amcName, schemeName } = req.query
  try {
    const collection = req.milestoneDb.collection("mfschemesDb")
    const doc = await collection.insertOne({ "FUND NAME": amcName, "scheme_name": schemeName })
    if (!doc) {
      throw new Error("Unable to add scheme")
    }
    res.status(201).json({ message: 'Scheme added', data: doc })
  } catch (error) {
    console.log("Error adding scheme: ", error.message)
    res.status(500).json({ error: `Error adding scheme: ${error.message}` })
  }
}


module.exports = {
  getKycStatus,
  addNfoSchemeToSchemes,
}

