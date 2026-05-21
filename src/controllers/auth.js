import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';

export const signup = async (req, res) => {
  try {
    const { email, password, organization_name } = req.body;

    if (!email || !password || !organization_name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if email exists
    const userExists = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create organization
    const orgResult = await pool.query(
      'INSERT INTO organizations (name) VALUES ($1) RETURNING id',
      [organization_name]
    );
    const organizationId = orgResult.rows[0].id;

    // Create user
    const userResult = await pool.query(
      'INSERT INTO users (organization_id, email, password_hash) VALUES ($1, $2, $3) RETURNING id, email',
      [organizationId, email, hashedPassword]
    );

    // Create settings
    await pool.query(
      'INSERT INTO settings (organization_id) VALUES ($1)',
      [organizationId]
    );

    const user = userResult.rows[0];
    const token = jwt.sign(
      { id: user.id, email: user.email, organization_id: organizationId },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: { id: user.id, email: user.email, organization_id: organizationId }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const userResult = await pool.query(
      'SELECT id, email, password_hash, organization_id FROM users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = userResult.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, organization_id: user.organization_id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, organization_id: user.organization_id }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
