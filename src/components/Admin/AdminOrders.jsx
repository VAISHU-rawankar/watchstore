import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { toast } from 'react-toastify';
import { Package, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch Orders
    const fetchOrders = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('authToken');
            const { data } = await axios.get(`${API_BASE_URL}/orders`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Sort by newest first
            setOrders(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
            toast.error("Failed to fetch orders");
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Update Status
    const handleConfirmOrder = async (orderId) => {
        if (!window.confirm("Mark this order as Completed?")) return;

        try {
            const token = localStorage.getItem('authToken');
            await axios.post(`${API_BASE_URL}/orders/${orderId}/confirm`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Order confirmed!");
            fetchOrders();
        } catch (error) {
            console.error(error);
            toast.error("Failed to update order");
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'complete': return 'bg-green-100 text-green-700 border-green-200';
            case 'paid': return 'bg-green-100 text-green-700 border-green-200';
            case 'pending': return 'bg-amber-50 text-amber-600 border-amber-200';
            case 'cancelled': return 'bg-red-50 text-red-600 border-red-200';
            default: return 'bg-slate-100 text-slate-600 border-slate-200';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold font-serif text-slate-800">Manage Orders</h2>
                <span className="text-slate-500 text-sm">Total Orders: {orders.length}</span>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-600 uppercase text-xs tracking-wider">
                                <th className="p-4 font-semibold">Order ID</th>
                                <th className="p-4 font-semibold">Customer</th>
                                <th className="p-4 font-semibold">Date</th>
                                <th className="p-4 font-semibold">Items</th>
                                <th className="p-4 font-semibold">Total</th>
                                <th className="p-4 font-semibold">Status</th>
                                <th className="p-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {orders.map(order => (
                                <tr key={order._id} className="hover:bg-slate-50/50 transition">
                                    <td className="p-4 text-sm font-mono text-slate-500">#{order._id.slice(-6)}</td>
                                    <td className="p-4 text-sm font-medium text-slate-800">
                                        {order.user?.name || "Unknown User"}
                                        <div className="text-xs text-slate-400 font-normal">{order.user?.email}</div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-500">
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 text-sm text-slate-600">
                                        <div className="flex flex-col gap-1">
                                            {order.orderItems.map((item, idx) => (
                                                <span key={idx} className="flex items-center gap-1 text-xs">
                                                    <span className="font-bold text-slate-700">{item.qty}x</span> {item.name}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm font-bold text-slate-800">₹{order.totalPrice.toLocaleString()}</td>
                                    <td className="p-4">
                                        <span className={`inline-flex px-2 py-1 rounded text-xs font-bold uppercase tracking-wider border ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        {order.status === 'Pending' ? (
                                            <button
                                                onClick={() => handleConfirmOrder(order._id)}
                                                className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded hover:bg-slate-700 transition flex items-center gap-1 ml-auto"
                                            >
                                                <CheckCircle size={14} /> Confirm
                                            </button>
                                        ) : (
                                            <button disabled className="text-xs bg-slate-100 text-slate-400 px-3 py-1.5 rounded cursor-not-allowed ml-auto border border-slate-200 uppercase font-bold tracking-wider">
                                                {order.status}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-slate-400 italic">No orders found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
