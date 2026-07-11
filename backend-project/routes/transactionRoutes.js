const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getTransactions, addTransaction, updateTransaction, deleteTransaction } = require('../controllers/transactionController');
const {
  transactionRules,
  idParamRule,
  getTransactionsQueryRules,
  validate,
} = require('../middleware/validators');

router.use(auth);

router.route('/')
  .get(getTransactionsQueryRules, validate, getTransactions)
  .post(transactionRules, validate, addTransaction);

router.route('/:id')
  .put(idParamRule, transactionRules, validate, updateTransaction)
  .delete(idParamRule, validate, deleteTransaction);

module.exports = router;
