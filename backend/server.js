const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'budget_tracker',
  user: process.env.DB_USER || 'budget_user',
  password: process.env.DB_PASSWORD || 'budget_pass123',
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to database:', err.stack);
  } else {
    console.log('Connected to PostgreSQL database');
    release();
  }
});

// Expenses endpoints
app.get('/api/expenses', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM expenses ORDER BY date DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/expenses', async (req, res) => {
  const { date, category, amount, description } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO expenses (date, category, amount, description) VALUES ($1, $2, $3, $4) RETURNING *',
      [date, category, amount, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/expenses/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM expenses WHERE id = $1', [req.params.id]);
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Income endpoints
app.get('/api/income', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM income ORDER BY date DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/income', async (req, res) => {
  const { date, source, amount, description } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO income (date, source, amount, description) VALUES ($1, $2, $3, $4) RETURNING *',
      [date, source, amount, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/income/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM income WHERE id = $1', [req.params.id]);
    res.json({ message: 'Income deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Savings endpoints
app.get('/api/savings', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM savings ORDER BY date DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/savings', async (req, res) => {
  const { date, account_type, amount, description } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO savings (date, account_type, amount, description) VALUES ($1, $2, $3, $4) RETURNING *',
      [date, account_type, amount, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/savings/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM savings WHERE id = $1', [req.params.id]);
    res.json({ message: 'Savings deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Investment projections
app.get('/api/projections', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM investment_projections');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projections/:id', async (req, res) => {
  const { current_balance, annual_return_rate, monthly_contribution } = req.body;
  try {
    const result = await pool.query(
      'UPDATE investment_projections SET current_balance = $1, annual_return_rate = $2, monthly_contribution = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [current_balance, annual_return_rate, monthly_contribution, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Analytics endpoints
app.get('/api/analytics/summary', async (req, res) => {
  try {
    const expenses = await pool.query('SELECT SUM(amount) as total FROM expenses');
    const income = await pool.query('SELECT SUM(amount) as total FROM income');
    const savings = await pool.query('SELECT SUM(amount) as total FROM savings');
    
    res.json({
      totalExpenses: parseFloat(expenses.rows[0].total) || 0,
      totalIncome: parseFloat(income.rows[0].total) || 0,
      totalSavings: parseFloat(savings.rows[0].total) || 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/analytics/expenses-by-category', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT category, SUM(amount) as total FROM expenses GROUP BY category ORDER BY total DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/analytics/monthly-trend', async (req, res) => {
  try {
    const expenses = await pool.query(
      `SELECT DATE_TRUNC('month', date) as month, SUM(amount) as total 
       FROM expenses 
       GROUP BY month 
       ORDER BY month DESC 
       LIMIT 12`
    );
    const income = await pool.query(
      `SELECT DATE_TRUNC('month', date) as month, SUM(amount) as total 
       FROM income 
       GROUP BY month 
       ORDER BY month DESC 
       LIMIT 12`
    );
    
    res.json({
      expenses: expenses.rows,
      income: income.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});