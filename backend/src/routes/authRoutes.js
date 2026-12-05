const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const Admin = require('../models/Admin');
const { protectAdmin, signAdminToken } = require('../middleware/auth');

const router = express.Router();

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(4, 'Password is required')
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const { email, password } = parsed.data;
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const valid = await admin.comparePassword(password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin._id);
    res.cookie('widelens_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('widelens_token');
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', protectAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

router.post('/change-password', protectAdmin, async (req, res, next) => {
  try {
    const schema = z.object({
      currentPassword: z.string().min(4),
      newPassword: z.string().min(8, 'New password must be at least 8 characters')
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const admin = await Admin.findById(req.admin._id);
    const valid = await admin.comparePassword(parsed.data.currentPassword);
    if (!valid) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    admin.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await admin.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
