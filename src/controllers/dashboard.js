import pool from '../db/pool.js';

export const getDashboard = async (req, res) => {
  try {
    const { organization_id } = req.query;

    if (!organization_id || req.user.organization_id !== parseInt(organization_id)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Total products
    const totalProducts = await pool.query(
      'SELECT COUNT(*) as count FROM products WHERE organization_id = $1',
      [organization_id]
    );

    // Total quantity on hand
    const totalQuantity = await pool.query(
      'SELECT SUM(quantity_on_hand) as total FROM products WHERE organization_id = $1',
      [organization_id]
    );

    // Low stock items
    const lowStockItems = await pool.query(
      `SELECT p.id, p.name, p.sku, p.quantity_on_hand, 
              COALESCE(p.low_stock_threshold, s.default_low_stock_threshold) as threshold
       FROM products p
       LEFT JOIN settings s ON p.organization_id = s.organization_id
       WHERE p.organization_id = $1
       AND p.quantity_on_hand <= COALESCE(p.low_stock_threshold, s.default_low_stock_threshold)
       ORDER BY p.quantity_on_hand ASC`,
      [organization_id]
    );

    res.json({
      total_products: parseInt(totalProducts.rows[0].count),
      total_quantity: totalQuantity.rows[0].total || 0,
      low_stock_items: lowStockItems.rows
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
