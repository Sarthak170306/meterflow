import { useState, useEffect } from 'react';
import { Play, Code, Clock, Database, Globe, Copy, Check, Terminal, Activity, Shield, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

const Playground = () => {
    const [apis, setApis] = useState([]);
    const [selectedApi, setSelectedApi] = useState(null);
    const [keys, setKeys] = useState([]);
    const [selectedKey, setSelectedKey] = useState('');
    const [endpoint, setEndpoint] = useState('');
    const [method, setMethod] = useState('GET');
    const [response, setResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchApis = async () => {
            try {
                const { data } = await api.get('/apis');
                setApis(data.data || []);
                if (data.data?.length > 0) setSelectedApi(data.data[0]);
            } catch (error) {
                toast.error("Failed to load APIs");
            }
        };
        fetchApis();
    }, []);

    useEffect(() => {
        if (selectedApi) {
            const fetchKeys = async () => {
                try {
                    const { data } = await api.get(`/apis/${selectedApi._id}/keys`);
                    setKeys(data.data || []);
                } catch (error) {
                    toast.error("Failed to load keys");
                }
            };
            fetchKeys();
        }
    }, [selectedApi]);

    const handleRunTest = async () => {
        if (!selectedKey) return toast.warning("Please enter or select an API Key");
        setLoading(true);
        try {
            const startTime = Date.now();
            const res = await api({
                method,
                url: `/gateway/${endpoint.replace(/^\//, '')}`,
                headers: { 'x-api-key': selectedKey }
            });
            const duration = Date.now() - startTime;
            setResponse({
                status: res.status,
                data: res.data,
                time: duration,
                size: JSON.stringify(res.data).length
            });
        } catch (error) {
            setResponse({
                status: error.response?.status || 500,
                data: error.response?.data || { message: error.message },
                time: 0
            });
        } finally {
            setLoading(false);
        }
    };

    const copyResponse = () => {
        navigator.clipboard.writeText(JSON.stringify(response?.data, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
            <div className="flex flex-col space-y-2">
                <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-500">
                    API Playground
                </h1>
                <p className="text-slate-400 max-w-2xl">
                    Test your API gateway routes with real-time metering and monitoring. Verify rate limits and security headers instantly.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Configuration Panel */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="glass p-8 rounded-[2rem] border border-slate-700/50 shadow-2xl space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                <Activity size={20} />
                            </div>
                            <h2 className="text-lg font-bold text-slate-100 tracking-tight">Request Config</h2>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Target API</label>
                                <select 
                                    className="w-full bg-slate-900/80 border border-slate-700/50 rounded-2xl px-4 py-4 text-slate-200 outline-none focus:border-primary transition-all appearance-none cursor-pointer"
                                    value={selectedApi?._id}
                                    onChange={(e) => setSelectedApi(apis.find(a => a._id === e.target.value))}
                                >
                                    {apis.map(api => <option key={api._id} value={api._id}>{api.name}</option>)}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Authentication</label>
                                <div className="relative group">
                                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input 
                                        type="password" 
                                        placeholder="Enter your MF_API_KEY..." 
                                        className="w-full bg-slate-900/80 border border-slate-700/50 rounded-2xl pl-12 pr-4 py-4 text-slate-200 outline-none focus:border-primary transition-all"
                                        value={selectedKey}
                                        onChange={(e) => setSelectedKey(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Endpoint Path</label>
                                <div className="flex gap-3">
                                    <select 
                                        className="w-24 bg-slate-900/80 border border-slate-700/50 rounded-2xl px-3 py-4 text-sm font-bold text-primary outline-none focus:border-primary"
                                        value={method}
                                        onChange={(e) => setMethod(e.target.value)}
                                    >
                                        <option>GET</option>
                                        <option>POST</option>
                                        <option>PUT</option>
                                        <option>DELETE</option>
                                    </select>
                                    
                                    <div className="relative flex-1">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs pointer-events-none opacity-40">/gateway/</div>
                                        <input 
                                            type="text" 
                                            className="w-full bg-slate-900/80 border border-slate-700/50 rounded-2xl pl-24 pr-12 py-4 text-slate-100 font-mono text-sm outline-none focus:border-primary transition-all"
                                            value={endpoint}
                                            onChange={(e) => setEndpoint(e.target.value)}
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <select 
                                                className="bg-transparent border-none text-[10px] text-slate-600 font-black uppercase cursor-pointer hover:text-slate-400 transition-colors"
                                                onChange={(e) => setEndpoint(e.target.value)}
                                                value=""
                                            >
                                                <option value="" disabled>Quick</option>
                                                <option value="users">Users</option>
                                                <option value="posts">Posts</option>
                                                <option value="status">Status</option>
                                                <option value="pokemon/1">PokeTest</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={handleRunTest}
                            disabled={loading || !selectedKey}
                            className={`w-full py-5 rounded-3xl font-black uppercase tracking-widest text-sm flex items-center justify-center gap-3 transition-all duration-300 shadow-xl ${
                                loading 
                                ? 'bg-slate-800 text-slate-600' 
                                : 'bg-gradient-to-r from-primary to-blue-600 text-white hover:scale-[1.02] active:scale-[0.98] shadow-primary/30'
                            }`}
                        >
                            {loading ? <RefreshCw className="animate-spin" /> : <Play size={20} fill="currentColor" />}
                            {loading ? "Executing..." : "Execute Request"}
                        </button>
                    </div>

                    <div className="glass p-6 rounded-[2rem] border border-slate-700/50 space-y-4">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            <Terminal size={14} /> Request Headers
                        </h3>
                        <div className="bg-slate-950/50 rounded-2xl p-4 font-mono text-[11px] space-y-1 border border-slate-800">
                            <div className="flex gap-4"><span className="text-primary">x-api-key:</span> <span className="text-slate-400 italic">••••••••••••••••</span></div>
                            <div className="flex gap-4"><span className="text-primary">Content-Type:</span> <span className="text-slate-400">application/json</span></div>
                            <div className="flex gap-4"><span className="text-primary">User-Agent:</span> <span className="text-slate-400">MeterFlow-Playground/1.0</span></div>
                        </div>
                    </div>
                </div>

                {/* Response Panel */}
                <div className="lg:col-span-7 h-full">
                    <div className="glass rounded-[2rem] border border-slate-700/50 h-full min-h-[600px] flex flex-col overflow-hidden bg-slate-950/40">
                        <div className="px-8 py-6 border-b border-slate-700/50 flex justify-between items-center bg-slate-900/20">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                                <span className="text-sm font-bold text-slate-300 uppercase tracking-widest">Response Body</span>
                            </div>
                            {response && (
                                <button 
                                    onClick={copyResponse}
                                    className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-white"
                                >
                                    {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                                </button>
                            )}
                        </div>

                        <div className="flex-1 p-8 font-mono text-sm overflow-auto">
                            {!response ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4">
                                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-800 flex items-center justify-center">
                                        <Code size={32} />
                                    </div>
                                    <p className="text-sm">Ready to execute request. Response will appear here.</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="flex flex-wrap gap-4">
                                        <div className={`px-4 py-2 rounded-2xl font-black border ${
                                            response.status < 400 ? 'bg-green-500/10 border-green-500/30 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.1)]' : 'bg-rose-500/10 border-rose-500/30 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
                                        }`}>
                                            STATUS: {response.status}
                                        </div>
                                        <div className="px-4 py-2 bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400 font-bold flex items-center gap-2">
                                            <Clock size={14} /> {response.time}ms
                                        </div>
                                        {response.size && (
                                            <div className="px-4 py-2 bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400 font-bold flex items-center gap-2">
                                                <Database size={14} /> {response.size}B
                                            </div>
                                        )}
                                    </div>
                                    
                                    <pre className="text-slate-300 leading-relaxed bg-slate-900/30 p-6 rounded-3xl border border-slate-800 shadow-inner">
                                        {JSON.stringify(response.data, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Playground;
