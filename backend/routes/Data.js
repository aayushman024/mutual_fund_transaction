const {  addNfoSchemeToSchemes } = require('../controllers/DataController');
const { getKycStatus } = require('../controllers/DataController');
// const verifyUser = require('../middlewares/VerifyUser');
const router = require('express').Router();

router.post("/kycstatuscheck", getKycStatus);

router.post("/add-scheme", addNfoSchemeToSchemes);

module.exports = router;