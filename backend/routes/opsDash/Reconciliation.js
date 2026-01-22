const { getRecoTransactions, updateRecoTransactions, approveReconciliation, exportRecoTransactions } = require('../../controllers/opsDash/ReconciliationController')
const verifyUser = require('../../middlewares/VerifyUser')

const router = require('express').Router()

router.get('/', verifyUser, getRecoTransactions);
router.patch('/:id', verifyUser, updateRecoTransactions);
router.patch('/:id/approve', verifyUser, approveReconciliation);

// Export Reconciliation Transactions
router.get('/export/reco-transactions', verifyUser, exportRecoTransactions);

module.exports = router