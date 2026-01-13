const Watch = require('../models/Watch');

// @desc    Get all watches
// @route   GET /api/watches
// @access  Public
const getWatches = async (req, res) => {
    try {
        const pageSize = Number(req.query.limit) || 12;
        const page = Number(req.query.page) || 1;

        const keyword = req.query.search
            ? {
                name: {
                    $regex: req.query.search,
                    $options: 'i',
                },
            }
            : {};

        const count = await Watch.countDocuments({ ...keyword });
        const watches = await Watch.find({ ...keyword })
            .limit(pageSize)
            .skip(pageSize * (page - 1));

        res.json({ watches, page, pages: Math.ceil(count / pageSize) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get watches by brand
// @route   GET /api/watches/brand/:brand
// @access  Public
const getWatchesByBrand = async (req, res) => {
    try {
        const watches = await Watch.find({ brand: req.params.brand });
        res.json(watches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a watch
// @route   POST /api/watches
// @access  Private/Admin
const createWatch = async (req, res) => {
    try {
        const { name, desc, price, img, gender, brand } = req.body;

        const watch = new Watch({
            name,
            desc,
            price,
            img,
            gender,
            brand
        });

        const createdWatch = await watch.save();
        res.status(201).json(createdWatch);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a watch
// @route   DELETE /api/watches/:id
// @access  Private/Admin
const deleteWatch = async (req, res) => {
    try {
        const watch = await Watch.findById(req.params.id);

        if (watch) {
            await watch.deleteOne();
            res.json({ message: 'Watch removed' });
        } else {
            res.status(404).json({ message: 'Watch not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getWatches, getWatchesByBrand, createWatch, deleteWatch };
