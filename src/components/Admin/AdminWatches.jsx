import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { Trash2, Plus, Image as ImageIcon } from 'lucide-react';
import { toast } from 'react-toastify';

export default function AdminWatches() {
    const [watches, setWatches] = useState([]);
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        desc: '',
        price: '',
        img: '',
        gender: 'men',
        brand: ''
    });

    const [showAddForm, setShowAddForm] = useState(false);

    // Fetch Watches
    const fetchWatches = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`${API_BASE_URL}/watches?limit=100`);
            setWatches(data.watches);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWatches();
    }, []);

    // Handle Delete
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this watch?")) return;
        try {
            const token = localStorage.getItem('authToken');
            await axios.delete(`${API_BASE_URL}/watches/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Watch deleted successfully");
            fetchWatches();
        } catch (error) {
            toast.error("Failed to delete watch");
        }
    };

    // Handle Create
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('authToken');
            await axios.post(`${API_BASE_URL}/watches`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Watch created successfully");
            setShowAddForm(false);
            setFormData({ name: '', desc: '', price: '', img: '', gender: 'men', brand: '' });
            fetchWatches();
        } catch (error) {
            console.error(error);
            toast.error("Failed to create watch");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold font-serif text-slate-800">Manage Watches</h2>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded hover:bg-slate-700 transition"
                >
                    {showAddForm ? 'Cancel' : <><Plus size={18} /> Add New Watch</>}
                </button>
            </div>

            {/* Add Form */}
            {showAddForm && (
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-100 mb-8 animate-fade-in">
                    <h3 className="text-lg font-semibold mb-4 text-slate-700">Add New Timepiece</h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Name</label>
                            <input
                                type="text"
                                required
                                className="w-full border border-slate-300 rounded p-2 focus:outline-none focus:border-slate-500"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Brand</label>
                            <input
                                type="text"
                                required
                                className="w-full border border-slate-300 rounded p-2 focus:outline-none focus:border-slate-500"
                                value={formData.brand}
                                onChange={e => setFormData({ ...formData, brand: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Price (e.g. ₹ 50,000)</label>
                            <input
                                type="text"
                                required
                                className="w-full border border-slate-300 rounded p-2 focus:outline-none focus:border-slate-500"
                                value={formData.price}
                                onChange={e => setFormData({ ...formData, price: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Gender</label>
                            <select
                                className="w-full border border-slate-300 rounded p-2 focus:outline-none focus:border-slate-500"
                                value={formData.gender}
                                onChange={e => setFormData({ ...formData, gender: e.target.value })}
                            >
                                <option value="men">Men</option>
                                <option value="women">Women</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-600 mb-1">Image URL</label>
                            <div className="flex gap-2">
                                <input
                                    type="url"
                                    required
                                    placeholder="https://..."
                                    className="w-full border border-slate-300 rounded p-2 focus:outline-none focus:border-slate-500"
                                    value={formData.img}
                                    onChange={e => setFormData({ ...formData, img: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-600 mb-1">Description</label>
                            <textarea
                                required
                                rows="2"
                                className="w-full border border-slate-300 rounded p-2 focus:outline-none focus:border-slate-500"
                                value={formData.desc}
                                onChange={e => setFormData({ ...formData, desc: e.target.value })}
                            />
                        </div>
                        <div className="md:col-span-2 flex justify-end">
                            <button
                                type="submit"
                                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition font-medium"
                            >
                                Create Watch
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Watches List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {watches.map(watch => (
                    <div key={watch._id} className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition">
                        <div className="h-48 overflow-hidden bg-slate-50 relative group">
                            <img src={watch.img} alt={watch.name} className="w-full h-full object-contain p-4 group-hover:scale-105 transition duration-500" />
                        </div>
                        <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-serif font-bold text-slate-800 text-lg truncate">{watch.name}</h3>
                                <span className="text-xs uppercase font-bold tracking-wider text-slate-400 border border-slate-200 px-1 rounded">{watch.gender}</span>
                            </div>
                            <p className="text-slate-500 text-sm mb-3 line-clamp-2">{watch.desc}</p>
                            <div className="flex justify-between items-center">
                                <span className="font-medium text-slate-900">{watch.price}</span>
                                <button
                                    onClick={() => handleDelete(watch._id)}
                                    className="text-red-400 hover:text-red-600 p-1 hover:bg-red-50 rounded transition"
                                    title="Delete Watch"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
