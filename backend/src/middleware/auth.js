const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'widelensby_amol_dev_secret_change_in_production_2026';
}

async function protectAdmin(req, res, next) {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.widelens_token) {
      token = req.cookies.widelens_token;
    }

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const admin = await Admin.findById(decoded.id).select('-passwordHash');

    if (!admin) {
      return res.status(401).json({ message: 'Admin account no longer exists.' });
    }

    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired authentication session.' });
  }
}

function signAdminToken(adminId) {
  return jwt.sign({ id: adminId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

module.exports = { protectAdmin, signAdminToken };
