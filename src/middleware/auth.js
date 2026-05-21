import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

export const requireOrgAccess = (req, res, next) => {
  const orgId = req.body.organization_id || req.query.organization_id || req.params.organization_id;
  
  if (!orgId || req.user.organization_id !== parseInt(orgId)) {
    return res.status(403).json({ error: 'Unauthorized access' });
  }
  
  next();
};
