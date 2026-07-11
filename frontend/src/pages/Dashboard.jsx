
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import './Dashboard.css';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.dashboard
      .getSummary()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="error-state">
        Error: {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="loading-state">
        Loading Financial Analytics Dashboard...
      </div>
    );
  }

  const pieData = {
    labels: data.categoryBreakdown.map((c) => c.category),
    datasets: [
      {
        data: data.categoryBreakdown.map((c) =>
          parseFloat(c.total)
        ),
        backgroundColor: [
          '#38bdf8',
          '#fb7185',
          '#fbbf24',
          '#34d399',
          '#a78bfa',
          '#f472b6',
          '#94a3b8',
          '#60a5fa'
        ]
      }
    ]
  };

  const barData = {
    labels: data.monthlySummary.map((m) => m.month),
    datasets: [
      {
        label: 'Income',
        data: data.monthlySummary.map((m) =>
          parseFloat(m.income)
        ),
        backgroundColor: '#10b981'
      },
      {
        label: 'Expenses',
        data: data.monthlySummary.map((m) =>
          parseFloat(m.expenses)
        ),
        backgroundColor: '#ef4444'
      }
    ]
  };

  return (
    <div className="dashboard-container">

      <div className="dashboard-header">
        <h1 className="dashboard-title">
          📊 Financial Analytics
        </h1>

        <p className="dashboard-subtitle">
          Real-time overview of your income,
          expenses and asset distribution.
        </p>
      </div>

      <div className="metrics-grid">

        <div className="metric-card">
          <span className="card-label">
            Total Income
          </span>

          <h2 className="card-value income">
            $
            {data.summary.income.toLocaleString(
              'en-US',
              { minimumFractionDigits: 2 }
            )}
          </h2>
        </div>

        <div className="metric-card">
          <span className="card-label">
            Total Expenses
          </span>

          <h2 className="card-value expense">
            $
            {data.summary.expenses.toLocaleString(
              'en-US',
              { minimumFractionDigits: 2 }
            )}
          </h2>
        </div>

        <div className="metric-card">
          <span className="card-label">
            Net Balance
          </span>

          <h2 className="card-value balance">
            $
            {data.summary.balance.toLocaleString(
              'en-US',
              { minimumFractionDigits: 2 }
            )}
          </h2>
        </div>

      </div>

      <div className="charts-grid">

        <div className="chart-card">
          <h3 className="chart-title">
            Expense Breakdown
          </h3>

          <div className="chart-wrapper">
            <Pie
              data={pieData}
              options={{
                responsive: true,
                maintainAspectRatio: false
              }}
            />
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">
            Monthly Comparison
          </h3>

          <div className="chart-wrapper">
            <Bar
              data={barData}
              options={{
                responsive: true,
                maintainAspectRatio: false
              }}
            />
          </div>
        </div>

      </div>

      <div className="table-card">

        <h3 className="chart-title">
          Recent Transactions
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table className="transactions-table">

            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {data.recentTransactions.map((t) => (
                <tr key={t.id}>

                  <td>{t.title}</td>

                  <td>
                    <span className="category-badge">
                      {t.category}
                    </span>
                  </td>

                  <td
                    className={
                      t.type === 'Income'
                        ? 'income-text'
                        : 'expense-text'
                    }
                  >
                    {t.type}
                  </td>

                  <td>
                    $
                    {parseFloat(t.amount).toFixed(2)}
                  </td>

                  <td>
                    {new Date(
                      t.transaction_date
                    ).toLocaleDateString()}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;

