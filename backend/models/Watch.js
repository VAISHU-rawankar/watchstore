const mongoose = require('mongoose');

const watchSchema = mongoose.Schema({
    name: { type: String, required: true },
    desc: { type: String, required: true },
    price: { type: String, required: true }, // Storing as string to match "₹ 6,19,000" format
    img: { type: String, required: true },
    gender: { type: String, required: true, enum: ['men', 'women'] },
    brand: { type: String }, // Optional, for brand filter
}, { timestamps: true });

module.exports = mongoose.model('Watch', watchSchema);
