const { Router } = require("express");
const router = Router();
const dataRoutes = require('./Data');
const opsRoutes = require('./opsDash/OpsRoutes');

router.use("/data", dataRoutes);
router.use('/ops-dash', opsRoutes);


module.exports = router;