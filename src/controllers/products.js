import pool from '../db/pool.js';

export const getProducts = async (req, res) => {
  try {
    const { organization_id } = req.query;

    if (!organization_id || req.user.organization_id !== parseInt(organization_id)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const search = req.query.search || '';
    const query = `
      SELECT * FROM products 
      WHERE organization_id = $1 
      AND (name ILIKE $2 OR sku ILIKE $2)
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [organization_id, `%${search}%`]);
    res.json(result.rows);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { organization_id, name, sku, quantity_on_hand, cost_price, selling_price, low_stock_threshold } = req.body;

    if (!organization_id || req.user.organization_id !== parseInt(organization_id)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (!name || !sku) {
      return res.status(400).json({ error: 'Name and SKU required' });
    }

    const result = await pool.query(
      `INSERT INTO products (organization_id, name, sku, quantity_on_hand, cost_price, selling_price, low_stock_threshold)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [organization_id, name, sku, quantity_on_hand || 0, cost_price, selling_price, low_stock_threshold]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create product error:', error);
    if (error.code === '23505') {
      return res.status(409).json({ error: 'SKU already exists for this organization' });
    }
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { organization_id, name, quantity_on_hand, cost_price, selling_price, low_stock_threshold } = req.body;

    if (!organization_id || req.user.organization_id !== parseInt(organization_id)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(
      `UPDATE products 
       SET name = COALESCE($1, name), 
           quantity_on_hand = COALESCE($2, quantity_on_hand),
           cost_price = COALESCE($3, cost_price),
           selling_price = COALESCE($4, selling_price),
           low_stock_threshold = COALESCE($5, low_stock_threshold),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 AND organization_id = $7 RETURNING *`,
      [name, quantity_on_hand, cost_price, selling_price, low_stock_threshold, id, organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { organization_id } = req.query;

    if (!organization_id || req.user.organization_id !== parseInt(organization_id)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 AND organization_id = $2 RETURNING id',
      [id, organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
