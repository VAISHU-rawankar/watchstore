const express = require('express');
const router = express.Router();
const { getWatches, getWatchesByBrand, createWatch, deleteWatch } = require('../controllers/watchController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getWatches).post(protect, admin, createWatch);
router.route('/brand/:brand').get(getWatchesByBrand);
router.route('/:id').delete(protect, admin, deleteWatch);

module.exports = router;
