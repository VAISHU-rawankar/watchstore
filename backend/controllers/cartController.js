const Cart = require('../models/Cart');
const Watch = require('../models/Watch');

// @desc    Get cart
// @route   GET /api/cart/:userId
// @access  Private
const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.params.userId }).populate('items.watch');
        if (cart) {
            res.json(cart.items);
        } else {
            res.json([]);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add item to cart
// @route   POST /api/cart/:userId/items
// @access  Private
const addToCart = async (req, res) => {
    const { watchId, quantity } = req.body; // Expect watchId and quantity

    try {
        let cart = await Cart.findOne({ user: req.params.userId });

        if (!cart) {
            cart = new Cart({ user: req.params.userId, items: [] });
        }

        const itemIndex = cart.items.findIndex(p => p.watch.toString() === watchId);

        if (itemIndex > -1) {
            // Product exists in the cart, update the quantity
            cart.items[itemIndex].quantity += Number(quantity);
        } else {
            // Product does not exist in cart, add new item
            cart.items.push({ watch: watchId, quantity: Number(quantity) });
        }

        await cart.save();
        // Return updated cart
        const updatedCart = await Cart.findOne({ user: req.params.userId }).populate('items.watch');
        res.status(201).json(updatedCart.items);
    } catch (error) {
        console.error("ADD TO CART ERROR:", error);
        res.status(500).json({ message: error.message, stack: error.stack });
    }
};

// @desc    Update cart item
// @route   PUT /api/cart/:userId/items/:itemId
// @access  Private
const updateCartItem = async (req, res) => {
    const { quantity } = req.body;
    // itemId here is efficiently the watchId based on context, or the subdocument id.
    // Let's assume it's the watchId for easier matching, or check both.

    try {
        const cart = await Cart.findOne({ user: req.params.userId });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        // Try to find by subdocument ID first, then by watch ID
        let itemIndex = cart.items.findIndex(p => p._id.toString() === req.params.itemId);
        if (itemIndex === -1) {
            itemIndex = cart.items.findIndex(p => p.watch.toString() === req.params.itemId);
        }

        if (itemIndex > -1) {
            cart.items[itemIndex].quantity = Number(quantity);
            await cart.save();
            const updatedCart = await Cart.findOne({ user: req.params.userId }).populate('items.watch');
            res.json(updatedCart.items);
        } else {
            res.status(404).json({ message: 'Item not found in cart' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove cart item
// @route   DELETE /api/cart/:userId/items/:itemId
// @access  Private
const removeCartItem = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.params.userId });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        // Filter out the item
        // Check if itemId matches subdoc id or watch id
        cart.items = cart.items.filter(p =>
            p._id.toString() !== req.params.itemId &&
            p.watch.toString() !== req.params.itemId
        );

        await cart.save();
        const updatedCart = await Cart.findOne({ user: req.params.userId }).populate('items.watch');
        res.json(updatedCart.items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Clear cart
// @route   DELETE /api/cart/:userId/clear
// @access  Private
const clearUserCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.params.userId });
        if (cart) {
            cart.items = [];
            await cart.save();
        }
        res.json([]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addToCart, getCart, updateCartItem, removeCartItem, clearUserCart };
