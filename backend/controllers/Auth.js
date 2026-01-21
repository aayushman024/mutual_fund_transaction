require('dotenv').config();
const User = require('../models/User');
const { ACCESS_TOKEN_NOT_FOUND } = require('../utils/stringConstants');
const { refreshZohoAccessToken } = require('../utils/refreshZohoAccessToken ');
const { fetchZohoPeopleData } = require('../utils/fetchZohoPeopleData');
 

const fetchSMList = async (req, res) => {
  try {

    const serviceManagers = await User.find({status:"active"})
      .populate("role")
      .then(users => 
        users.filter(u => u.role?.name === "Service Manager" || u.role?.name === "Chief Operation Officer" && u.name) // skip null/empty names
          .map(u => u.name)
      );

    res.status(200).json({ success: true, data: serviceManagers });
  } catch (err) {
    console.error("Error in fetchSMList:", err);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

// Fetch RM Names from Zoho People
const fetchRMList = async (req, res) => {
  try {
    let access_token = req.session.user?.access_token;
    const refresh_token = req.session.user?.refresh_token;

    if (!access_token && !refresh_token) {
      return res.status(401).json({ message: ACCESS_TOKEN_NOT_FOUND });
    }

    const peopleUrl = 'https://people.zoho.com/people/api/forms/P_EmployeeView/records';

    let fetchPeople;
    try {
      fetchPeople = await fetchZohoPeopleData(peopleUrl, access_token);
    } catch (err) {
      // If access_token is expired, generate new from refresh_token if that's available
      if (refresh_token) {
        access_token = await refreshZohoAccessToken(refresh_token);
        req.session.user.access_token = access_token;
        fetchPeople = await fetchZohoPeopleData(peopleUrl, access_token);
      } else {
        throw err;
      }
    }

    // Filter out full names of RMs
    const relationshipManagers = fetchPeople.data
      .filter(person => person.Title?.includes('Relationship Manager'))
      .map(person => `${person['First Name']} ${person['Last Name']}`.trim());

    res.status(200).json({ data: relationshipManagers });
  } catch (err) {
    console.error("Error in fetchRMList: \n", err);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
}

module.exports = {
  fetchSMList,
  fetchRMList,
}
