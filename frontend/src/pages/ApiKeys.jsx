import { useState, useEffect } from 'react';
import { Plus, Key, Link as LinkIcon, Trash2, RefreshCw, Shield, Zap, Activity, Copy, Check } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

const ApiKeys = () => {
    const [apis, setApis] = useState([]);
    const [selectedApi, setSelectedApi] = useState(null);
    const [keys, setKeys] = useState([]);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(null);
    const [newSecret, setNewSecret] = useState(null);

    // Form state
    const [showForm, setShowForm] = useState(false);
    const [newApi, setNewApi] = useState({ name: '', baseUrl: '', rateLimit: 100, alertThreshold: 80 });

    useEffect(() => {
        fetchApis();
    }, []);

    useEffect(() => {
        if (selectedApi && selectedApi._id) {
            fetchKeys(selectedApi._id);
        }
    }, [selectedApi]);

    const fetchApis = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/apis');
            const apiList = Array.isArray(data.data) ? data.data : [];
            setApis(apiList);
            if (apiList.length > 0 && !selectedApi) {
                setSelectedApi(apiList[0]);
            }
        } catch (error) {
            console.error("Fetch APIs Error:", error);
            toast.error("Failed to load APIs");
        } finally {
            setLoading(false);
        }
    };

    const fetchKeys = async (apiId) => {
        try {
            const { data } = await api.get(`/apis/${apiId}/keys`);
            setKeys(Array.isArray(data.data) ? data.data : []);
        } catch (error) {
            toast.error("Failed to load API keys");
        }
    };

    const handleCreateApi = async (e) => {
        e.preventDefault();
        try {
            const formattedApi = {
                ...newApi,
                rateLimit: Number(newApi.rateLimit),
                alertThreshold: Number(newApi.alertThreshold)
            };
            const { data } = await api.post('/apis', formattedApi);
            toast.success("API registered successfully!");
            setApis([...apis, data.data]);
            setSelectedApi(data.data);
            setShowForm(false);
            setNewApi({ name: '', baseUrl: '', rateLimit: 100, alertThreshold: 80 });
        } catch (error) {
            toast.error(error.response?.data?.message || "Error creating API");
        }
    };

    const copyToClipboard = (text, id) => {
        navigator.clipboard.writeText(text);
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    };

    const generateKey = async () => {
        try {
            const { data } = await api.post(`/apis/${selectedApi._id}/keys`);
            setNewSecret(data.data.key);
            setKeys([...keys, data.data]);
            toast.success("New key generated!");
        } catch (error) {
            toast.error("Failed to generate key");
        }
    };

    const revokeKey = async (keyId) => {
        try {
            await api.put(`/apis/keys/${keyId}/revoke`);
            toast.success("Key revoked");
            fetchKeys(selectedApi._id);
        } catch (error) {
            toast.error("Failed to revoke key");
        }
    };

    const rotateKey = async (keyId) => {
        if (!window.confirm("Are you sure? This will revoke current key and issue a new one.")) return;
        try {
            const { data } = await api.post(`/apis/keys/${keyId}/rotate`);
            setNewSecret(data.data.key);
            toast.success("Key rotated successfully!");
            fetchKeys(selectedApi._id);
        } catch (error) {
            toast.error("Failed to rotate key");
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
                    API Management
                </h1>
                <button
                    onClick={() => setShowForm(prev => !prev)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-blue-600 rounded-lg transition-colors font-medium text-white shadow-lg shadow-primary/20"
                >
                    <Plus size={20} />
                    {showForm ? "Cancel Registration" : "Register New API"}
                </button>
            </div>

            {showForm && (
                <div className="glass p-6 rounded-2xl border border-slate-700/50 animate-slide-up">
                    <h2 className="text-xl font-semibold text-slate-100 mb-4">API Registration</h2>
                    <form onSubmit={handleCreateApi} className="flex flex-wrap gap-4 items-end">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end relative z-20">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Quick Presets</label>
                            <select 
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === 'github') setNewApi({ ...newApi, name: 'GitHub API', baseUrl: 'https://api.github.com' });
                                    if (val === 'pokeapi') setNewApi({ ...newApi, name: 'PokeAPI', baseUrl: 'https://pokeapi.co/api/v2' });
                                    if (val === 'openai') setNewApi({ ...newApi, name: 'OpenAI Proxy', baseUrl: 'https://api.openai.com/v1' });
                                    if (val === 'stripe') setNewApi({ ...newApi, name: 'Stripe Gateway', baseUrl: 'https://api.stripe.com/v1' });
                                }}
                                className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3.5 text-slate-300 outline-none focus:border-primary transition-all cursor-pointer appearance-none"
                            >
                                <option value="">Select a Preset...</option>
                                <option value="github">GitHub API</option>
                                <option value="pokeapi">PokeAPI (REST)</option>
                                <option value="openai">OpenAI API</option>
                                <option value="stripe">Stripe API</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">API Name</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Stripe Gateway"
                                className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3.5 text-white outline-none focus:border-primary transition-all shadow-inner"
                                value={newApi.name}
                                onChange={(e) => setNewApi({ ...newApi, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Target Base URL</label>
                            <input
                                type="url"
                                required
                                placeholder="https://api.github.com"
                                className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3.5 text-white outline-none focus:border-primary transition-all shadow-inner"
                                value={newApi.baseUrl}
                                onChange={(e) => setNewApi({ ...newApi, baseUrl: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Limit/min</label>
                            <input
                                type="number"
                                className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3.5 text-white outline-none focus:border-primary transition-all shadow-inner"
                                value={newApi.rateLimit}
                                onChange={(e) => setNewApi({ ...newApi, rateLimit: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <button type="submit" className="px-8 py-4 bg-primary hover:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 transition-all">
                            Connect API Proxy
                        </button>
                    </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 glass rounded-2xl border border-slate-700/50 p-4 h-fit">
                    <h3 className="font-bold text-slate-500 mb-4 px-2 uppercase tracking-widest text-[10px]">Active Endpoints</h3>
                    <div className="space-y-2">
                        {apis.map(api => (
                            <button
                                key={api._id}
                                onClick={() => setSelectedApi(api)}
                                className={`w-full text-left px-4 py-3 rounded-xl transition-all relative overflow-hidden group ${
                                    selectedApi?._id === api._id 
                                        ? 'bg-primary/20 border border-primary/30 text-primary' 
                                        : 'hover:bg-slate-800/50 text-slate-400 border border-transparent'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-medium truncate">{api.name}</span>
                                    <div className={`w-2 h-2 rounded-full ${api.status === 'Healthy' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-slate-600'}`} />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="md:col-span-3 space-y-6">
                    {selectedApi ? (
                        <>
                            <div className="glass rounded-2xl border border-slate-700/50 p-6">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3">
                                            <h2 className="text-2xl font-bold text-slate-100">{selectedApi.name}</h2>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${selectedApi.status === 'Healthy' ? 'text-green-400 bg-green-400/10' : 'text-rose-400 bg-rose-400/10'}`}>
                                                {selectedApi.status || 'Active'}
                                            </span>
                                        </div>
                                        <p className="text-slate-500 font-mono text-xs">{selectedApi.baseUrl}</p>
                                    </div>
                                    <button onClick={generateKey} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors border border-slate-700">
                                        <Key size={14} /> New API Key
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-800 pt-6">
                                    <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-800">
                                        <p className="text-slate-500 text-xs mb-1">Rate Limit</p>
                                        <p className="text-xl font-bold text-slate-200">{selectedApi.rateLimit} <span className="text-xs text-slate-500">req/min</span></p>
                                    </div>
                                    <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-800">
                                        <p className="text-slate-500 text-xs mb-1">Total Keys</p>
                                        <p className="text-xl font-bold text-slate-200">{keys.length}</p>
                                    </div>
                                    <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-800">
                                        <p className="text-slate-500 text-xs mb-1">Status</p>
                                        <p className="text-xl font-bold text-slate-200">{selectedApi.status || 'Active'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="glass rounded-2xl border border-slate-700/50 p-6">
                                <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                                    <Shield size={16} className="text-primary" /> API Security Keys
                                </h3>
                                <div className="space-y-3">
                                    {keys.map(k => (
                                        <div key={k._id} className="flex items-center justify-between p-4 bg-slate-900/30 border border-slate-800 rounded-xl">
                                            <div className="flex items-center gap-4">
                                                <Key size={18} className="text-slate-500" />
                                                <div className="font-mono text-sm text-slate-300">{k.maskedKey}</div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => rotateKey(k._id)} className="p-2 text-slate-500 hover:text-accent transition-colors"><RefreshCw size={16} /></button>
                                                <button onClick={() => revokeKey(k._id)} className="p-2 text-slate-500 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="glass rounded-2xl border border-slate-700/50 p-12 text-center text-slate-500 h-full flex flex-col items-center justify-center">
                            <Activity size={48} className="mb-4 opacity-10" />
                            <p>No API selected. Select an endpoint to manage keys.</p>
                        </div>
                    )}
                </div>
            </div>

            {newSecret && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
                    <div className="glass max-w-md w-full p-8 rounded-3xl border border-primary/30 shadow-2xl">
                        <h2 className="text-xl font-bold text-white mb-2">Save your API Key</h2>
                        <p className="text-slate-400 text-sm mb-6">This key will only be shown once.</p>
                        <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 mb-6 relative">
                            <code className="text-accent font-mono break-all block">{newSecret}</code>
                            <button onClick={() => copyToClipboard(newSecret, 'modal')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                                {copied === 'modal' ? <Check size={18} /> : <Copy size={18} />}
                            </button>
                        </div>
                        <button onClick={() => setNewSecret(null)} className="w-full py-3 bg-primary text-white rounded-xl font-bold">Done</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApiKeys;
