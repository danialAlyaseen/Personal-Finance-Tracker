import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { validateTransaction, parseApiError } from '../utils/validators';
import './Transactions.css';

const CATEGORIES = {
  Income: [
    'Salary',
    'Freelance',
    'Investment',
    'Gift',
    'Bonus',
    'Business',
    'Other'
  ],
  Expense: [
    'Food',
    'Rent',
    'Travel',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Health',
    'Education',
    'Utilities',
    'Other'
  ]
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
  title: '',
  amount: '',
  type: 'Expense',
  category: 'Food',
  description: '',
  transaction_date: ''
});
  const [filters, setFilters] = useState({
    category: '', type: '', search: '', page: 1
  });
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');

  const loadTransactions = async () => {
    let query = `?page=${filters.page}&limit=7`;
    if (filters.category) query += `&category=${encodeURIComponent(filters.category)}`;
    if (filters.type) query += `&type=${encodeURIComponent(filters.type)}`;
    if (filters.search) query += `&search=${encodeURIComponent(filters.search)}`;
    try {
      setLoadError('');
      const data = await api.transactions.getAll(query);
      setTransactions(data);
    } catch (err) {
      setLoadError(parseApiError(err).message);
    }
  };

  useEffect(() => { loadTransactions(); }, [filters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validateTransaction(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    try {
      await api.transactions.create(form);
      setForm({ title: '', amount: '', type: 'Expense', category: 'Food', description: '', transaction_date: '' });
      setErrors({});
      loadTransactions();
    } catch (err) {
      const { message, fieldErrors: apiFieldErrors } = parseApiError(err);
      setErrors(prev => ({ ...prev, ...apiFieldErrors, _form: message }));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this transaction?")) {
      try {
        await api.transactions.delete(id);
        loadTransactions();
      } catch (err) {
        setLoadError(parseApiError(err).message);
      }
    }
  };

  return (
    <>
      <div className="transactions-page-header">
        <h1 className="transactions-page-title">Transactions</h1>
        <p className="transactions-page-subtitle">Log and review your financial activity</p>
      </div>

      <div className="transactions-container">

        
        <div className="form-panel">
          <div className="panel-header">
            <div className="panel-header-icon">➕</div>
            <div>
              <h3>New Entry</h3>
              <p>Record a transaction</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>

            {errors._form && <p className="field-error form-level-error">{errors._form}</p>}

            <div className="form-field">
              <label className="form-field-label">Title</label>
              <input
                type="text"
                placeholder="e.g. Grocery shopping"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
              />
              {errors.title && <p className="field-error">{errors.title}</p>}
            </div>

            <div className="form-field">
              <label className="form-field-label">Type</label>
              <div className="type-toggle">
                <button
  type="button"
  className={`type-toggle-btn ${form.type === 'Expense' ? 'active-expense' : ''}`}
  onClick={() =>
    setForm({
      ...form,
      type: 'Expense',
      category: CATEGORIES.Expense[0]
    })
  }
>
  📤 Expense
</button>

<button
  type="button"
  className={`type-toggle-btn ${form.type === 'Income' ? 'active-income' : ''}`}
  onClick={() =>
    setForm({
      ...form,
      type: 'Income',
      category: CATEGORIES.Income[0]
    })
  }
>
  📥 Income
</button>
              </div>
            </div>

            <div className="form-field">
  <label className="form-field-label">Category</label>
  <select
    value={form.category}
    onChange={e => setForm({ ...form, category: e.target.value })}
  >
    {CATEGORIES[form.type].map(cat => (
      <option key={cat} value={cat}>
        {cat}
      </option>
    ))}
  </select>
</div>

            <div className="form-field">
              <label className="form-field-label">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                required
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
              />
              {errors.amount && <p className="field-error">{errors.amount}</p>}
            </div>

           

            <div className="form-field">
              <label className="form-field-label">Date</label>
              <input
                type="date"
                required
                value={form.transaction_date}
                onChange={e => setForm({ ...form, transaction_date: e.target.value })}
              />
              {errors.transaction_date && <p className="field-error">{errors.transaction_date}</p>}
            </div>

            <div className="form-field">
              <label className="form-field-label">Description (optional)</label>
              <textarea
                placeholder="Add a note..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
              {errors.description && <p className="field-error">{errors.description}</p>}
            </div>

            <button type="submit">Save Entry</button>
          </form>
        </div>

        
        <div className="table-panel">
          <div className="panel-header">
            <div className="panel-header-icon">📋</div>
            <div>
              <h3>History</h3>
              <p>Your recorded transactions</p>
            </div>
          </div>

          
          {loadError && <p className="field-error form-level-error">{loadError}</p>}

          <div className="filters-bar">
            <div className="filter-search">
              <span className="filter-search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by title..."
                onChange={e => setFilters({ ...filters, search: e.target.value, page: 1 })}
              />
            </div>

            <select onChange={e => setFilters({ ...filters, type: e.target.value, page: 1 })}>
              <option value="">All Types</option>
              <option value="Income">Income</option>
              <option value="Expense">Expense</option>
            </select>

            <select
  onChange={e =>
    setFilters({
      ...filters,
      category: e.target.value,
      page: 1
    })
  }
>
  <option value="">All Categories</option>

  {Object.values(CATEGORIES)
    .flat()
    .filter((cat, index, arr) => arr.indexOf(cat) === index)
    .map(cat => (
      <option key={cat} value={cat}>
        {cat}
      </option>
    ))}
</select>
          </div>

          
          {transactions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💳</div>
              <p>No transactions found. Add one to get started.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t.id}>
                    <td className="date-cell">
                      {new Date(t.transaction_date).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </td>
                    <td style={{ fontWeight: 500, color: '#0f172a' }}>{t.title}</td>
                    <td>
                      <span className={`badge ${t.type === 'Income' ? 'badge-income' : 'badge-expense'}`}>
                        {t.type === 'Income' ? '↑' : '↓'} {t.type}
                      </span>
                    </td>
                    <td className="category-text">{t.category}</td>
                    <td className={`desc-cell ${t.description ? 'has-content' : ''}`}>
                      {t.description || '—'}
                    </td>
                    <td className="amount-cell">
                      ${parseFloat(t.amount).toFixed(2)}
                    </td>
                    <td>
                      <button className="btn-delete" onClick={() => handleDelete(t.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          
          <div className="pagination">
            <span className="pagination-info">Page {filters.page}</span>
            <div className="pagination-controls">
              <button
                disabled={filters.page === 1}
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
              >
                ← Prev
              </button>
              <button
                disabled={transactions.length < 5}
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              >
                Next →
              </button>
            </div>
          </div>
        </div>

      </div>
    </>
  );
};

export default Transactions;