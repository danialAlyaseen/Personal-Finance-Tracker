const db = require('../config/db');

exports.getSummary = async (req, res) => {
  const userId = req.user.id;
  console.log("USER:", req.user);
  console.log("DASHBOARD HIT");
console.log("USER ID:", req.user.id);
  try {
    const totals = await db.query(
      `SELECT 
        COALESCE(SUM(CASE WHEN type = 'Income' THEN amount ELSE 0 END), 0) as total_income,
        COALESCE(SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END), 0) as total_expenses
       FROM transactions WHERE user_id = $1`, [userId]
    );

    const recent = await db.query(
      `SELECT * FROM transactions WHERE user_id = $1 ORDER BY transaction_date DESC LIMIT 5`, [userId]
    );

    const categoryBreakdown = await db.query(
      `SELECT category, SUM(amount) as total FROM transactions 
       WHERE user_id = $1 AND type = 'Expense' GROUP BY category`, [userId]
    );

    const monthlySummary = await db.query(
  `SELECT TO_CHAR(transaction_date, 'YYYY-MM') as month,
    SUM(CASE WHEN type = 'Income' THEN amount ELSE 0 END) as income,
    SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END) as expenses
   FROM transactions 
   WHERE user_id = $1
   GROUP BY month 
   ORDER BY month ASC 
   LIMIT 6`,
  [req.user.id]
);

    res.json({
      summary: {
        income: parseFloat(totals.rows[0].total_income),
        expenses: parseFloat(totals.rows[0].total_expenses),
        balance: totals.rows[0].total_income - totals.rows[0].total_expenses
      },
      recentTransactions: recent.rows,
      categoryBreakdown: categoryBreakdown.rows,
      monthlySummary: monthlySummary.rows
    });
  } catch (err) {
    console.log("DASHBOARD ERROR:", err);
  res.status(500).json({ error: err.message });
  }
};