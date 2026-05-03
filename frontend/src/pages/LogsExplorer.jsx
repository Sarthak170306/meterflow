import { useState, useEffect } from 'react';
import { Search, Clock, ChevronLeft, ChevronRight, Activity, Calendar, Hash, Globe, MousePointer2 } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

const LogsExplorer = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [filters, setFilters] = useState({ endpoint: '', status: '', method: '' });

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                setLoading(true);
                const { data } = await api.get('/analytics/logs', {
                    params: { page, ...filters }
                });
                setLogs(data.data || []);
                setTotal(data.total || 0);
            } catch (error) {
                toast.error("Failed to fetch logs");
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, [page, filters]);

    const getStatusStyle = (status) => {
        if (status < 300) return 'bg-green-500/10 text-green-400 border-green-500/20';
        if (status < 400) return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-white">Traffic Inspector</h1>
                    <p className="text-slate-400 font-medium mt-1">Monitor every incoming request to your API gateway in real-time.</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-900/50 rounded-2xl border border-slate-800">
                    <Activity size={16} className="text-primary animate-pulse" />
                    <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Live Feed</span>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="glass-card p-4 rounded-[2rem] flex flex-wrap gap-4 items-center border border-slate-700/50">
                <div className="flex-1 min-w-[280px] relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search endpoints..." 
                        className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-300 outline-none focus:border-primary transition-all"
                        value={filters.endpoint}
                        onChange={(e) => setFilters({ ...filters, endpoint: e.target.value })}
                    />
                </div>
                
                <div className="flex gap-3">
                    <select 
                        className="bg-slate-950/50 border border-slate-800 rounded-2xl px-5 py-3 text-xs font-bold text-slate-400 outline-none focus:border-primary cursor-pointer"
                        value={filters.method}
                        onChange={(e) => setFilters({ ...filters, method: e.target.value })}
                    >
                        <option value="">ALL METHODS</option>
                        <option value="GET">GET</option>
                        <option value="POST">POST</option>
                        <option value="PUT">PUT</option>
                        <option value="DELETE">DELETE</option>
                    </select>

                    <select 
                        className="bg-slate-950/50 border border-slate-800 rounded-2xl px-5 py-3 text-xs font-bold text-slate-400 outline-none focus:border-primary cursor-pointer"
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="">ALL STATUS</option>
                        <option value="200">200 OK</option>
                        <option value="401">401 AUTH</option>
                        <option value="429">429 LIMIT</option>
                        <option value="500">500 ERROR</option>
                    </select>
                </div>
            </div>

            {/* Logs Table */}
            <div className="glass-card rounded-[2.5rem] border border-slate-700/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/40 border-b border-slate-800/50">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Request Details</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-center">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Performance</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/30">
                            {loading ? (
                                Array(6).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="4" className="px-8 py-6 h-16 bg-slate-900/10"></td>
                                    </tr>
                                ))
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-20 text-center text-slate-600 font-medium">No activity found in this range.</td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log._id} className="hover:bg-slate-800/20 transition-all group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <span className={`px-2 py-1 rounded-md text-[9px] font-black tracking-widest border ${
                                                    log.method === 'GET' ? 'text-primary border-primary/20 bg-primary/5' : 
                                                    log.method === 'POST' ? 'text-accent border-accent/20 bg-accent/5' : 'text-slate-400 border-slate-700 bg-slate-800/50'
                                                }`}>
                                                    {log.method}
                                                </span>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-slate-200 mono">{log.endpoint}</span>
                                                    <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                                                        <Hash size={10} /> {log.apiKey}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`px-3 py-1 rounded-full text-xs font-black border ${getStatusStyle(log.status)}`}>
                                                {log.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2 text-slate-400 font-bold text-xs">
                                                <Clock size={14} className="text-slate-600" />
                                                {log.latency}ms
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex flex-col items-end">
                                                <span className="text-xs font-bold text-slate-300">
                                                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                </span>
                                                <span className="text-[10px] text-slate-600 font-medium">
                                                    {new Date(log.timestamp).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* Pagination */}
                <div className="px-8 py-6 bg-slate-900/20 border-t border-slate-800/50 flex justify-between items-center">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                        Showing <span className="text-slate-200">{(page-1)*15 + 1}-{Math.min(page*15, total)}</span> of <span className="text-slate-200">{total}</span> events
                    </p>
                    <div className="flex gap-2">
                        <button 
                            disabled={page === 1}
                            onClick={() => setPage(p => p - 1)}
                            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button 
                            disabled={page * 15 >= total}
                            onClick={() => setPage(p => p + 1)}
                            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LogsExplorer;
