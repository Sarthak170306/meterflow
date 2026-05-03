import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Mail, ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [resetToken, setResetToken] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/auth/forgot-password', { email });
            toast.success("Reset link sent!");
            setSent(true);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to process request");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[80vh] px-4">
            <div className="glass p-8 w-full max-w-md border border-slate-700/50 shadow-2xl relative overflow-hidden">
                <div className="absolute -right-20 -top-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
                
                {!sent ? (
                    <>
                        <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Forgot Password?</h2>
                        <p className="text-slate-400 text-sm mb-8 font-medium">Enter your email and we'll generate a secure reset token for you.</p>
                        
                        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="email"
                                        className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-primary transition-all shadow-inner"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="your@email.com"
                                        required
                                    />
                                </div>
                            </div>
                            
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary hover:bg-blue-600 text-white font-black uppercase tracking-widest text-sm py-5 rounded-2xl shadow-xl shadow-primary/20 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                                {loading ? <RefreshCw className="animate-spin" size={20} /> : "Send Reset Link"}
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="text-center space-y-6">
                        <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 mx-auto border border-green-500/20">
                            <CheckCircle size={40} />
                        </div>
                        <h2 className="text-2xl font-black text-white">Reset Link Sent!</h2>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            A secure reset link has been dispatched. Since this is a developer demo, please <b>check your Backend Terminal (Console)</b> to see the simulated email and the reset link.
                        </p>
                        
                        <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-xs text-blue-400 font-medium italic">
                            Tip: In production, this link would go to the user's real email inbox.
                        </div>

                        <Link 
                            to="/login"
                            className="block w-full bg-slate-800 text-white font-black uppercase tracking-widest text-sm py-4 rounded-2xl hover:bg-slate-700 transition-colors"
                        >
                            Return to Login
                        </Link>
                    </div>
                )}
                
                <div className="mt-8 text-center border-t border-slate-800/50 pt-6">
                    <Link to="/login" className="text-slate-400 hover:text-white flex items-center justify-center gap-2 text-sm font-bold transition-colors">
                        <ArrowLeft size={16} /> Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
