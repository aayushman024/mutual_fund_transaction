const verifyUser = require('../middlewares/VerifyUser');
const { fetchSMList, fetchRMList } = require('../controllers/Auth');
const router = require('express').Router();

// route to fetch service manager from zoho people
router.get("/zoho/fetchServiceManager", verifyUser, fetchSMList);

// route to fetch service manager from zoho people
router.get("/zoho/fetchRelationshipManager", fetchRMList);


module.exports = router;