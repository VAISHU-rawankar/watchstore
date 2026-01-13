const mongoose = require('mongoose');

const cartSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
        {
            watch: { type: mongoose.Schema.Types.ObjectId, ref: 'Watch', required: true },
            quantity: { type: Number, required: true, default: 1 },
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);
