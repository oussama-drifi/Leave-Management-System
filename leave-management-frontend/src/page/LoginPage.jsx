import { useState } from 'react';
import api from "../api/axios";
import { login } from '../services/AuthService';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
    const navigate = useNavigate();
    const { setUser } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await api.get("/sanctum/csrf-cookie");
            const response = await login(form);
            setUser(response.data.user);
            navigate(response.data.user.role === 'hr' ? '/hr' : '/dashboard');
        } catch (err) {
            setError(err.response?.status === 401 ? "Invalid email or password." : "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm">

                {/* Brand mark */}
                <div className="text-center mb-8">
                    <div className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center text-white text-sm font-bold mx-auto mb-4">
                        HR
                    </div>
                    <h1 className="text-xl font-semibold text-zinc-900">Sign in to HR Connect</h1>
                    <p className="text-sm text-zinc-500 mt-1">Enter your credentials to continue</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6">
                    {error && (
                        <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium text-zinc-700">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@company.com"
                                required
                                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md outline-none placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 transition"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium text-zinc-700">Password</label>
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                required
                                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md outline-none placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 transition"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white text-sm font-medium rounded-md transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? "Signing in…" : "Sign in"}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-zinc-400 mt-6">
                    Don't have an account? Contact your HR department.
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
