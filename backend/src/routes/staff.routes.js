const express = require('express');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');

const router = express.Router();

// All staff routes require staff role
router.use(authenticate, authorizeRoles('staff'));

// GET /menu/all - get all menu items (including unavailable)
router.get('/menu/all', async (_req, res) => {
	try {
		const items = await MenuItem.find({}).sort({ name: 1 });
		return res.json({ items });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// PUT /menu/availability/:id
router.put('/menu/availability/:id', async (req, res) => {
	try {
		const item = await MenuItem.findById(req.params.id);
		if (!item) return res.status(404).json({ message: 'Not found' });
		item.isAvailable = !item.isAvailable;
		await item.save();
		return res.json({ item });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// GET /orders - get all placed orders
router.get('/orders', async (_req, res) => {
	try {
		const orders = await Order.find().sort({ createdAt: -1 }).populate('studentId', 'username');
		return res.json({ orders });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

// PUT /orders/status/:id
router.put('/orders/status/:id', async (req, res) => {
	try {
		const { status } = req.body;
		if (!['placed', 'preparing', 'prepared', 'delivered'].includes(status)) {
			return res.status(400).json({ message: 'Invalid status' });
		}
		const order = await Order.findByIdAndUpdate(
			req.params.id,
			{ $set: { status } },
			{ new: true }
		);
		if (!order) return res.status(404).json({ message: 'Not found' });
		return res.json({ order });
	} catch (err) {
		return res.status(500).json({ message: 'Server error' });
	}
});

module.exports = router;
