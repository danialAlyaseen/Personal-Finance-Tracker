const db = require('../config/db');

exports.getTransactions = async (req, res) => {
  const userId = req.user.id;
  const { category, type, startDate, endDate, search, sortBy = 'transaction_date', order = 'DESC', page = 1, limit = 10 } = req.query;
  
  let queryStr = `SELECT * FROM transactions WHERE user_id = $1`;
  const params = [userId];
  let counter = 2;

  if (category) { queryStr += ` AND category = $${counter++}`; params.push(category); }
  if (type) { queryStr += ` AND type = $${counter++}`; params.push(type); }
  if (startDate) { queryStr += ` AND transaction_date >= $${counter++}`; params.push(startDate); }
  if (endDate) { queryStr += ` AND transaction_date <= $${counter++}`; params.push(endDate); }
  if (search) { queryStr += ` AND title ILIKE $${counter++}`; params.push(`%${search}%`); }

  
  const validSortColumns = ['transaction_date', 'amount', 'title'];
  const finalSort = validSortColumns.includes(sortBy) ? sortBy : 'transaction_date';
  const finalOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  
  queryStr += ` ORDER BY ${finalSort} ${finalOrder}`;

  // Pagination
  const offset = (page - 1) * limit;
  queryStr += ` LIMIT $${counter++} OFFSET $${counter++}`;
  params.push(parseInt(limit), offset);

  try {
    const result = await db.query(queryStr, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addTransaction = async (req, res) => {
  const { title, amount, type, category, description, transaction_date } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO transactions (user_id, title, amount, type, category, description, transaction_date) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [req.user.id, title, amount, type, category, description, transaction_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTransaction = async (req, res) => {
  const { id } = req.params;
  const { title, amount, type, category, description, transaction_date } = req.body;
  try {
    const result = await db.query(
      `UPDATE transactions SET title=$1, amount=$2, type=$3, category=$4, description=$5, transaction_date=$6 
       WHERE id=$7 AND user_id=$8 RETURNING *`,
      [title, amount, type, category, description, transaction_date, id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Transaction not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTransaction = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query('DELETE FROM transactions WHERE id=$1 AND user_id=$2 RETURNING *', [id, req.user.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Transaction not found" });
    res.json({ message: "Transaction deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};