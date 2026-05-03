import { useState, useEffect } from 'react';
import { CreditCard, Download, ExternalLink, ShieldCheck, History, Wallet, TrendingUp, Zap, Receipt } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

const Billing = () => {
    const [billingData, setBillingData] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);

    const fetchBilling = async () => {
        try {
            const { data } = await api.get('/billing/details');
            setBillingData(data.data);
            const invResponse = await api.get('/billing/invoices');
            setInvoices(invResponse.data.data);
        } catch (error) {
            toast.error("Failed to load billing information");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBilling();
    }, []);

    const handlePay = async () => {
        setPaying(true);
        try {
            await api.post('/billing/pay');
            toast.success("Payment Successful! Your balance has been reset.");
            // Refresh data
            fetchBilling();
        } catch (error) {
            toast.error("Payment failed. Please try again.");
        } finally {
            setPaying(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-white">Billing & Usage</h1>
                    <p className="text-slate-400 font-medium mt-1">Manage your subscriptions and usage-based invoices.</p>
                </div>
                <div className="flex gap-3">
                    <button className="glass px-4 py-2.5 rounded-xl border border-slate-700/50 flex items-center gap-2 text-sm font-bold text-slate-300 hover:bg-slate-800 transition-colors">
                        <Download size={18} /> Export CSV
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Billing Card */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="glass-card p-10 rounded-[3rem] bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700/50 relative overflow-hidden">
                        <div className="absolute -right-20 -top-20 w-80 h-80 bg-primary/10 rounded-full blur-[100px]" />
                        
                        <div className="flex justify-between items-start relative z-10">
                            <div className="space-y-1">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Current Balance</span>
                                <h2 className="text-6xl font-black text-white mt-2">
                                    ₹{billingData?.amount?.toFixed(2) || '0.00'}
                                </h2>
                            </div>
                            <div className="bg-slate-950/50 p-4 rounded-3xl border border-slate-800">
                                <CreditCard size={32} className="text-primary" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 pt-8 border-t border-slate-800/50 relative z-10">
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Requests</p>
                                <p className="text-2xl font-black text-white mt-1">{billingData?.totalRequests || 0}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Next Billing Date</p>
                                <p className="text-2xl font-black text-white mt-1">May 28, 2026</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Pricing Plan</p>
                                <p className="text-2xl font-black text-white mt-1">Growth</p>
                            </div>
                        </div>

                        <div className="mt-12 flex gap-4 relative z-10">
                            <button 
                                onClick={handlePay}
                                disabled={paying || !billingData?.amount}
                                className="flex-1 py-4 bg-primary hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/20 transition-all flex items-center justify-center gap-2"
                            >
                                {paying ? "Processing..." : "Pay Now"}
                            </button>
                            <button className="px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-bold transition-all border border-slate-700">
                                View Invoices
                            </button>
                        </div>
                    </div>

                    <div className="glass-card p-8 rounded-[2.5rem] border border-slate-700/50">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
                                <History size={22} className="text-slate-500" /> Usage History
                            </h3>
                            <span className="text-xs font-bold text-slate-500 uppercase">Last 3 Months</span>
                        </div>
                        
                        <div className="space-y-4">
                            {invoices.length > 0 ? (
                                invoices.map((invoice, i) => (
                                    <div key={i} className="flex items-center justify-between p-5 bg-slate-900/30 border border-slate-800 rounded-2xl hover:bg-slate-900/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-500">
                                                <Receipt size={20} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-200">{invoice.month}</p>
                                                <p className="text-xs text-slate-500 font-medium">{invoice.usage}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-black text-white">₹{invoice.amount.toFixed(2)}</p>
                                            <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">{invoice.status}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10">
                                    <div className="w-16 h-16 bg-slate-900/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-800">
                                        <Receipt size={24} className="text-slate-600" />
                                    </div>
                                    <p className="text-slate-500 font-bold">No payment history yet</p>
                                    <p className="text-[10px] text-slate-600 uppercase tracking-widest mt-1">Real-time invoices will appear here</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    <div className="glass-card p-8 rounded-[2.5rem] border border-slate-700/50 bg-gradient-to-b from-indigo-500/5 to-transparent">
                        <h3 className="text-lg font-bold text-white mb-6">Current Subscription</h3>
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                    <Wallet size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-white">Growth Plan</p>
                                    <p className="text-xs text-slate-500 font-medium">₹500 / month base</p>
                                </div>
                            </div>
                            
                            <div className="p-4 bg-slate-950/50 rounded-2xl border border-slate-800 space-y-3">
                                <div className="flex justify-between text-xs font-bold">
                                    <span className="text-slate-500">API LIMIT</span>
                                    <span className="text-slate-300">Unlimited</span>
                                </div>
                                <div className="flex justify-between text-xs font-bold">
                                    <span className="text-slate-500">RATE LIMIT</span>
                                    <span className="text-slate-300">10k / min</span>
                                </div>
                                <div className="flex justify-between text-xs font-bold">
                                    <span className="text-slate-500">SUPPORT</span>
                                    <span className="text-slate-300">24/7 Priority</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8 rounded-[2.5rem] border border-slate-700/50">
                        <div className="flex items-center gap-3 mb-6">
                            <ShieldCheck className="text-accent" size={24} />
                            <h3 className="text-lg font-bold text-white">Payment Security</h3>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">
                            Your payment information is encrypted and processed via our secure partners. We do not store full credit card details on our servers.
                        </p>
                        <button className="mt-6 w-full flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors">
                            Manage Methods <ExternalLink size={14} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Billing;
