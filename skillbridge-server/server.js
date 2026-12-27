const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json()); // lets the server read data sent to it

const db = new Pool();

app.get('/jobs', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM jobs ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: 'Could not load jobs' });
  }
});

// Create a new account
app.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ error: 'Fill all fields. Password needs 8+ characters.' });
  }

  try {
    const hash = await bcrypt.hash(password, 10); // scramble the password
    await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
      [name, email.toLowerCase(), hash, role || 'student']
    );
    res.status(201).json({ message: 'Account created. You can log in now.' });
  } catch (error) {
    console.log(error.message);
    const taken = error.code === '23505'; // the email already exists
    res.status(400).json({ error: taken ? 'Email already registered' : 'Could not register' });
  }
});

// Log in
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Enter email and password' });
  }

  try {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Wrong email or password' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });
    res.json({ token, name: user.name, role: user.role });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: 'Could not log in' });
  }
});

// Only let logged-in users through
function requireLogin(req, res, next) {
  const token = (req.headers.authorization || '').split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Please log in' });
  }
}

// List my applications
app.get('/applications', requireLogin, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT jobs.id, jobs.title, jobs.company
       FROM applications
       JOIN jobs ON jobs.id = applications.job_id
       WHERE applications.user_id = $1
       ORDER BY applications.applied_at`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: 'Could not load applications' });
  }
});

// Apply to a job
app.post('/applications', requireLogin, async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Only students can apply' });
  }
  try {
    await db.query('INSERT INTO applications (user_id, job_id) VALUES ($1, $2)', [
      req.user.id,
      req.body.jobId,
    ]);
    res.status(201).json({ message: 'Applied' });
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ error: 'Could not apply' });
  }
});

// Post a new job (recruiters only)
app.post('/jobs', requireLogin, async (req, res) => {
  if (req.user.role !== 'recruiter') {
    return res.status(403).json({ error: 'Only recruiters can post jobs' });
  }

  const { title, company } = req.body;
  if (!title || !company) {
    return res.status(400).json({ error: 'Enter a title and company' });
  }

  try {
    const result = await db.query(
      'INSERT INTO jobs (title, company) VALUES ($1, $2) RETURNING *',
      [title, company]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: 'Could not post the job' });
  }
});

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});

