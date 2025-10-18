const express = require('express');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Feedback = require('../models/Feedback');
const Announcement = require('../models/Announcement');

const router = express.Router();

// GET /menu - available items
router.get('/menu', authenticate, async (_req, res) => {
	try {
		const items = await MenuItem.find({ isAvailable: true }).sort({ name: 1 });
		return res.json({ items });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// POST /orders - student only
router.post('/orders', authenticate, authorizeRoles('student'), async (req, res) => {
	try {
		const { items } = req.body; // [{menuItemId, name, quantity, price}]
		if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'No items' });
		const totalPrice = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
		const order = await Order.create({ studentId: req.user.id, items, totalPrice });
		return res.status(201).json({ order });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// GET /orders/my-orders - student only
router.get('/orders/my-orders', authenticate, authorizeRoles('student'), async (req, res) => {
	try {
		const orders = await Order.find({ studentId: req.user.id }).sort({ createdAt: -1 });
		return res.json({ orders });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// POST /feedback - student only
router.post('/feedback', authenticate, authorizeRoles('student'), async (req, res) => {
	try {
		const { feedbackText, rating } = req.body;
		if (!feedbackText) return res.status(400).json({ message: 'Feedback required' });
		const fb = await Feedback.create({ studentId: req.user.id, feedbackText, rating });
		return res.status(201).json({ feedback: fb });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// GET /feedback - admin and staff
router.get('/feedback', authenticate, authorizeRoles('admin', 'staff'), async (_req, res) => {
	try {
		const f = await Feedback.find().sort({ createdAt: -1 }).populate('studentId', 'username');
		return res.json({ feedback: f });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// POST /announcements - admin or staff
router.post('/announcements', authenticate, authorizeRoles('admin', 'staff'), async (req, res) => {
	try {
		const { title, content } = req.body;
		if (!title || !content) return res.status(400).json({ message: 'Missing fields' });
		const ann = await Announcement.create({ authorId: req.user.id, title, content });
		return res.status(201).json({ announcement: ann });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// GET /announcements - all users
router.get('/announcements', authenticate, async (_req, res) => {
	try {
		const anns = await Announcement.find().sort({ createdAt: -1 }).populate('authorId', 'username role');
		return res.json({ announcements: anns });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

module.exports = router;
