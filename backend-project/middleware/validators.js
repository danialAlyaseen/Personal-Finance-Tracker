const { body, query, param, validationResult } = require('express-validator');


exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map(e => ({ field: e.path, message: e.msg }));
    return res.status(400).json({ error: 'Validation failed.', details: formatted });
  }
  next();
};

const ALLOWED_TYPES = ['Income', 'Expense'];
const ALLOWED_CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Gift', 'Bonus', 'Business', // income
  'Food', 'Rent', 'Travel', 'Transportation', 'Shopping', 'Entertainment',
  'Health', 'Education', 'Utilities', // expense
  'Other'
];

exports.registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.')
    .matches(/^[\p{L}\s'-]+$/u).withMessage('Name can only contain letters, spaces, apostrophes and hyphens.'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please enter a valid email address.')
    .isLength({ max: 254 }).withMessage('Email is too long.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be between 8 and 72 characters.')
    .matches(/[a-z]/).withMessage('Password must include at least one lowercase letter.')
    .matches(/[A-Z]/).withMessage('Password must include at least one uppercase letter.')
    .matches(/\d/).withMessage('Password must include at least one number.')
    .matches(/[^A-Za-z0-9]/).withMessage('Password must include at least one special character.'),
];

exports.loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ max: 72 }).withMessage('Invalid credentials.'),
];

exports.transactionRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required.')
    .isLength({ min: 1, max: 120 }).withMessage('Title must be at most 120 characters.'),
  body('amount')
    .notEmpty().withMessage('Amount is required.')
    .isFloat({ gt: 0, lt: 1000000000 }).withMessage('Amount must be a positive number.')
    .toFloat(),
  body('type')
    .notEmpty().withMessage('Type is required.')
    .isIn(ALLOWED_TYPES).withMessage(`Type must be one of: ${ALLOWED_TYPES.join(', ')}.`),
  body('category')
    .notEmpty().withMessage('Category is required.')
    .isIn(ALLOWED_CATEGORIES).withMessage('Invalid category.'),
  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 500 }).withMessage('Description must be at most 500 characters.'),
  body('transaction_date')
    .notEmpty().withMessage('Transaction date is required.')
    .isISO8601().withMessage('Transaction date must be a valid date (YYYY-MM-DD).')
    .toDate(),
];

exports.idParamRule = [
  param('id').isInt({ min: 1 }).withMessage('Invalid transaction id.').toInt(),
];

exports.getTransactionsQueryRules = [
  query('category').optional().isIn(ALLOWED_CATEGORIES).withMessage('Invalid category filter.'),
  query('type').optional().isIn(ALLOWED_TYPES).withMessage('Invalid type filter.'),
  query('startDate').optional().isISO8601().withMessage('Invalid startDate.'),
  query('endDate').optional().isISO8601().withMessage('Invalid endDate.'),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search term is too long.'),
  query('sortBy').optional().isIn(['transaction_date', 'amount', 'title']).withMessage('Invalid sortBy value.'),
  query('order').optional().isIn(['ASC', 'DESC', 'asc', 'desc']).withMessage('Invalid order value.'),
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('Invalid page value.').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Invalid limit value.').toInt(),
];
