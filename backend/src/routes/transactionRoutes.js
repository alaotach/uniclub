const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { authenticate, hasPermission, isClubMember } = require('../middleware/auth');
const { validateTransaction } = require('../middleware/validators');

// Create transaction
router.post('/',
  authenticate,
  hasPermission('manage_finances'),
  validateTransaction,
  transactionController.createTransaction
);

// Approve transaction
router.put('/:transactionId/approve',
  authenticate,
  hasPermission('manage_finances'),
  transactionController.approveTransaction
);

// Get club transactions
router.get('/clubs/:clubId',
  authenticate,
  isClubMember,
  transactionController.getClubTransactions
);

// Get club budget
router.get('/clubs/:clubId/budget',
  authenticate,
  transactionController.getClubBudget
);

module.exports = router;
