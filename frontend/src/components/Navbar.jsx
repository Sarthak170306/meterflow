import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Key, ListTree, PlayCircle, Receipt, LogOut, Cpu, Bell, User, Check, Trash2, Shield, CreditCard, Zap, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef(null);

    const navItems = [
        { path: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
        { path: '/api-keys', icon: <Key size={18} />, label: 'API Keys' },
        { path: '/logs', icon: <ListTree size={18} />, label: 'Logs' },
        { path: '/playground', icon: <PlayCircle size={18} />, label: 'Playground' },
        { path: '/billing', icon: <Receipt size={18} />, label: 'Billing' },
    ];

    useEffect(() => {
        if (user) {
            fetchNotifications();
            // Polling for demo purposes
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [user]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            const { data } = await api.get('/notifications');
            setNotifications(data.data);
            setUnreadCount(data.data.filter(n => !n.read).length);
        } catch (error) {
            console.error("Failed to fetch notifications");
        }
    };

    const markAllRead = async () => {
        try {
            await api.patch('/notifications/read/all');
            setNotifications(notifications.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
            toast.success("All caught up!");
        } catch (error) {
            toast.error("Failed to mark all as read");
        }
    };

    const markRead = async (id) => {
        try {
            await api.patch(`/notifications/read/${id}`);
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error("Failed to mark as read");
        }
    };

    const getIcon = (category) => {
        switch (category) {
            case 'Security': return <Shield size={16} className="text-rose-400" />;
            case 'Billing': return <CreditCard size={16} className="text-amber-400" />;
            case 'API': return <Zap size={16} className="text-primary" />;
            default: return <Info size={16} className="text-slate-400" />;
        }
    };

    if (!user) return null;

    return (
        <div className="fixed top-0 left-0 right-0 z-50">
            <nav className="glass w-full border-b border-slate-700/40 shadow-xl px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-12">
                    <Link to="/" className="flex items-center gap-2.5 group">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">
                            <Cpu size={22} fill="white" />
                        </div>
                        <span className="text-xl font-black tracking-tighter text-white">MeterFlow</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-1 bg-slate-900/50 p-1 rounded-2xl border border-slate-800/50">
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                                    location.pathname === item.path
                                        ? 'bg-slate-800 text-white shadow-inner'
                                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                                }`}
                            >
                                {item.icon}
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative" ref={dropdownRef}>
                        <button 
                            onClick={() => setShowNotifications(!showNotifications)}
                            className={`p-2 rounded-xl transition-all relative ${showNotifications ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                        >
                            <Bell size={20} />
                            {unreadCount > 0 && (
                                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 rounded-full border-2 border-slate-900 text-[8px] font-black flex items-center justify-center text-white animate-bounce">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {/* Notification Dropdown */}
                        {showNotifications && (
                            <div className="absolute right-0 mt-4 w-96 glass-card border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                                <div className="p-5 border-b border-slate-800/50 flex items-center justify-between bg-slate-900/50">
                                    <h3 className="font-black text-white tracking-tight uppercase text-xs">Notifications</h3>
                                    {unreadCount > 0 && (
                                        <button 
                                            onClick={markAllRead}
                                            className="text-[10px] font-black text-primary hover:text-blue-400 uppercase tracking-widest flex items-center gap-1 transition-colors"
                                        >
                                            <Check size={12} /> Mark all read
                                        </button>
                                    )}
                                </div>
                                
                                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                    {notifications.length > 0 ? (
                                        notifications.map((notif) => (
                                            <div 
                                                key={notif._id} 
                                                className={`p-4 border-b border-slate-800/30 flex gap-4 transition-colors hover:bg-slate-800/30 ${!notif.read ? 'bg-primary/5' : ''}`}
                                                onClick={() => !notif.read && markRead(notif._id)}
                                            >
                                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${!notif.read ? 'bg-slate-900 border-primary/30' : 'bg-slate-950 border-slate-800'}`}>
                                                    {getIcon(notif.category)}
                                                </div>
                                                <div className="flex-1 space-y-1">
                                                    <div className="flex justify-between items-start">
                                                        <p className={`text-xs font-black ${!notif.read ? 'text-white' : 'text-slate-400'}`}>{notif.title}</p>
                                                        <span className="text-[9px] text-slate-600 font-bold uppercase">{new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{notif.message}</p>
                                                </div>
                                                {!notif.read && <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-12 text-center">
                                            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-slate-700 mx-auto mb-4 border border-slate-800">
                                                <Bell size={24} />
                                            </div>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">No notifications yet</p>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="p-4 bg-slate-900/30 text-center border-t border-slate-800/50">
                                    <button className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors">
                                        View All History
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <div className="h-8 w-[1px] bg-slate-800 mx-2" />

                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-bold text-white leading-none">{user.name}</p>
                            <p className="text-[10px] text-slate-500 font-medium capitalize">{user.role || 'API Owner'}</p>
                        </div>
                        <button 
                            onClick={logout}
                            className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-400 hover:border-rose-400/30 transition-all shadow-lg"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </nav>
        </div>
    );
};

export default Navbar;

