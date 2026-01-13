import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import AdminWatches from '../../components/Admin/AdminWatches';
import AdminOrders from '../../components/Admin/AdminOrders';
import { LayoutDashboard, ShoppingBag, Watch } from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('watches');
    const navigate = useNavigate();

    useEffect(() => {
        // Basic Admin Check
        const token = localStorage.getItem('authToken');
        const userInfo = localStorage.getItem('userInfo');
        if (!token || !userInfo) {
            navigate('/login');
            return;
        }
        const user = JSON.parse(userInfo);
        if (!user.isAdmin) {
            navigate('/'); // Redirect non-admins
        }
    }, [navigate]);

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />
            <ToastContainer />

            <main className="max-w-7xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-serif font-bold text-slate-900">Admin Dashboard</h1>
                    <p className="text-slate-500 mt-1">Manage store inventory and customer orders.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar / Tabs */}
                    <aside className="w-full lg:w-64 flex-shrink-0">
                        <nav className="flex flex-col gap-2 bg-white p-4 rounded-lg shadow-sm border border-slate-100">
                            <button
                                onClick={() => setActiveTab('watches')}
                                className={`flex items-center gap-3 px-4 py-3 rounded-md transition text-sm font-medium ${activeTab === 'watches' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                            >
                                <Watch size={18} /> Manage Watches
                            </button>
                            <button
                                onClick={() => setActiveTab('orders')}
                                className={`flex items-center gap-3 px-4 py-3 rounded-md transition text-sm font-medium ${activeTab === 'orders' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                            >
                                <ShoppingBag size={18} /> Manage Orders
                            </button>
                        </nav>
                    </aside>

                    {/* Content Area */}
                    <section className="flex-1">
                        {activeTab === 'watches' && <AdminWatches />}
                        {activeTab === 'orders' && <AdminOrders />}
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    );
}
