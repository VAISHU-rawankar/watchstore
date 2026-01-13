const mongoose = require('mongoose');

const orderSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderItems: [
        {
            name: { type: String, required: true },
            qty: { type: Number, required: true },
            img: { type: String, required: true },
            price: { type: String, required: true },
            watch: { type: mongoose.Schema.Types.ObjectId, ref: 'Watch', required: true },
        }
    ],
    totalPrice: { type: Number, required: true },
    status: { type: String, required: true, default: 'Pending' },
    paymentInfo: {
        id: { type: String },
        status: { type: String },
    },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
