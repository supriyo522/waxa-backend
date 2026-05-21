import pool from '../db/pool.js';

export const getSettings = async (req, res) => {
  try {
    const { organization_id } = req.query;

    if (!organization_id || req.user.organization_id !== parseInt(organization_id)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(
      'SELECT * FROM settings WHERE organization_id = $1',
      [organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { organization_id, default_low_stock_threshold } = req.body;

    if (!organization_id || req.user.organization_id !== parseInt(organization_id)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(
      `UPDATE settings 
       SET default_low_stock_threshold = COALESCE($1, default_low_stock_threshold),
           updated_at = CURRENT_TIMESTAMP
       WHERE organization_id = $2 RETURNING *`,
      [default_low_stock_threshold, organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
