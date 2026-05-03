import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Zap, ShieldCheck, AlertCircle, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalRequests: 0,
        errorRequests: 0,
        activeApis: 0,
        activeKeys: 0,
        usageGraph: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/billing/stats');
                setStats(data.data);
            } catch (error) {
                toast.error("Failed to load dashboard stats");
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const StatCard = ({ title, value, icon: Icon, color, trend }) => (
        <div className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group">
            <div className={`absolute -right-8 -top-8 w-32 h-32 bg-${color}-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700`} />
            <div className="flex justify-between items-start">
                <div className={`p-4 rounded-3xl bg-${color}-500/10 text-${color}-400 mb-6`}>
                    <Icon size={28} />
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 text-sm font-bold ${trend > 0 ? 'text-green-400' : 'text-rose-400'}`}>
                        {trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{title}</p>
            <h3 className="text-4xl font-black text-white mt-1">{loading ? '---' : value}</h3>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-white">System Insights</h1>
                    <p className="text-slate-400 font-medium mt-1">Real-time performance metrics and gateway status.</p>
                </div>
                <div className="flex gap-3">
                    <div className="glass px-4 py-2 rounded-2xl border border-slate-700/50 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-xs font-bold text-slate-300">SYSTEM HEALTHY</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <StatCard title="Total Requests" value={stats.totalRequests} icon={Zap} color="blue" trend={12} />
                <StatCard title="Active Proxies" value={stats.activeApis} icon={ShieldCheck} color="emerald" />
                <StatCard title="Active Keys" value={stats.activeKeys} icon={Activity} color="indigo" />
                <StatCard title="Error Rate" value={`${((stats.errorRequests / stats.totalRequests || 0) * 100).toFixed(1)}%`} icon={AlertCircle} color="rose" trend={-2} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 glass-card p-8 rounded-[2.5rem] border border-slate-700/50">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-white tracking-tight">Traffic Velocity</h3>
                            <p className="text-sm text-slate-500 font-medium">Daily request volume for the last 30 days</p>
                        </div>
                        <TrendingUp size={24} className="text-slate-700" />
                    </div>
                    
                    <div className="h-[350px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.usageGraph}>
                                <defs>
                                    <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis 
                                    dataKey="_id" 
                                    stroke="#475569" 
                                    fontSize={10} 
                                    tickLine={false} 
                                    axisLine={false}
                                    tickFormatter={(val) => val.split('-').slice(1).join('/')}
                                />
                                <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip 
                                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', fontSize: '12px', fontWeight: 'bold' }}
                                    itemStyle={{ color: '#3b82f6' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="count" 
                                    stroke="#3b82f6" 
                                    strokeWidth={4}
                                    fillOpacity={1} 
                                    fill="url(#colorUsage)" 
                                    animationDuration={2000}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card p-8 rounded-[2.5rem] border border-slate-700/50 flex flex-col">
                    <h3 className="text-xl font-bold text-white mb-6 tracking-tight">Status Distribution</h3>
                    <div className="flex-1 flex flex-col justify-center space-y-6">
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold text-slate-400">
                                <span>200 SUCCESS</span>
                                <span>{stats.totalRequests - stats.errorRequests}</span>
                            </div>
                            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] transition-all duration-1000" 
                                    style={{ width: `${((stats.totalRequests - stats.errorRequests) / stats.totalRequests * 100) || 0}%` }} 
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold text-slate-400">
                                <span>4XX/5XX ERRORS</span>
                                <span>{stats.errorRequests}</span>
                            </div>
                            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)] transition-all duration-1000" 
                                    style={{ width: `${(stats.errorRequests / stats.totalRequests * 100) || 0}%` }} 
                                />
                            </div>
                        </div>
                    </div>
                    <div className="mt-8 p-4 bg-primary/10 rounded-2xl border border-primary/20">
                        <p className="text-[10px] font-bold text-primary uppercase tracking-widest text-center">Peak usage detected at 14:00 UTC</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
