import React, { useState, useLayoutEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { Eye, EyeOff, Lock } from 'lucide-react';
import AuthTradeBackground from '@/components/auth/AuthTradeBackground';
import authService from '@/services/auth.service';

const inputClass =
    'w-full h-12 px-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-950 placeholder:text-slate-400 outline-none transition-colors focus:border-[#24B36B]';

const fontStyle = {
    fontFamily: '"Geist", "Inter", -apple-system, BlinkMacSystemFont, sans-serif',
};

const AdminLogin = () => {
    const navigate = useNavigate();
    const pageRef = useRef(null);

    const [credentials, setCredentials] = useState({
        email: '',
        password: '',
    });
    const [fieldErrors, setFieldErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitError, setSubmitError] = useState('');

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const ctx = gsap.context(() => {
            gsap.from('.admin-auth-item', {
                y: 12,
                autoAlpha: 0,
                duration: 0.45,
                stagger: 0.05,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
            });
        }, pageRef);
        return () => ctx.revert();
    }, []);

    const validateField = (name, value) => {
        if (name === 'email') {
            if (!value?.trim()) return 'Email is required';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email address';
            return '';
        }
        if (name === 'password') {
            if (!value) return 'Password is required';
            return '';
        }
        return '';
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCredentials((prev) => ({ ...prev, [name]: value }));
        setTouched((prev) => ({ ...prev, [name]: true }));
        setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched((prev) => ({ ...prev, [name]: true }));
        setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        const emailErr = validateField('email', credentials.email);
        const passErr = validateField('password', credentials.password);
        setTouched({ email: true, password: true });
        setFieldErrors({ email: emailErr, password: passErr });
        if (emailErr || passErr) return;

        try {
            setLoading(true);
            await authService.login(credentials.email.trim(), credentials.password, 'admin');
            navigate('/admin/dashboard');
        } catch (err) {
            const detail = err?.response?.data?.detail;
            setSubmitError(
                typeof detail === 'string'
                    ? detail
                    : 'Sign in failed. Verify your staff email and password.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            ref={pageRef}
            className="relative min-h-screen w-full bg-white text-slate-950 flex flex-col overflow-hidden"
            style={fontStyle}
        >
            <AuthTradeBackground />

            {/* Minimal Top Bar */}
            <header className="relative z-10 w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
                <Link to="/" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <span className="text-xl font-black tracking-tight text-slate-950">Pillar Trade</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        by
                        <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-3.5 w-auto" />
                    </span>
                </Link>
                <Link
                    to="/login"
                    className="text-xs font-semibold text-slate-500 hover:text-[#1D955A] transition-colors"
                >
                    User sign in
                </Link>
            </header>

            {/* Centered Card */}
            <main className="relative z-10 flex-1 flex items-center justify-center px-6 pb-16">
                <div className="w-full max-w-[420px]">
                    <div className="admin-auth-item flex items-center justify-between gap-3 mb-6">
                        <h1 className="text-[32px] sm:text-[34px] font-normal tracking-[-0.015em] text-slate-950">
                            Admin sign in
                        </h1>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D955A] bg-[#F4FBF7] border border-[#24B36B]/25 px-2.5 py-1 rounded-full shrink-0">
                            <Lock size={11} />
                            Staff
                        </span>
                    </div>

                    <div className="admin-auth-item rounded-2xl bg-[#F4FBF7] border border-[#24B36B]/20 p-6 sm:p-7">
                        {submitError && (
                            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                                {submitError}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} noValidate className="space-y-4">
                            <div>
                                <label htmlFor="admin-email" className="block text-xs font-medium text-slate-600 mb-1.5">
                                    Staff email
                                </label>
                                <input
                                    id="admin-email"
                                    type="email"
                                    name="email"
                                    value={credentials.email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="admin@pillartrade.com"
                                    className={`${inputClass} ${touched.email && fieldErrors.email ? 'border-red-400' : ''}`}
                                />
                                {touched.email && fieldErrors.email && (
                                    <p className="mt-1 text-[11px] text-red-600">{fieldErrors.email}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="admin-password" className="block text-xs font-medium text-slate-600 mb-1.5">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="admin-password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={credentials.password}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        placeholder="Enter your password"
                                        className={`${inputClass} pr-11 ${touched.password && fieldErrors.password ? 'border-red-400' : ''}`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 p-1 flex items-center cursor-pointer"
                                        tabIndex={-1}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {touched.password && fieldErrors.password && (
                                    <p className="mt-1 text-[11px] text-red-600">{fieldErrors.password}</p>
                                )}
                            </div>

                            <div className="pt-1">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-6 py-2.5 bg-[#24B36B] hover:bg-[#1D955A] disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer"
                                >
                                    {loading ? 'Signing in...' : 'Sign in'}
                                </button>
                            </div>
                        </form>
                    </div>

                    <p className="admin-auth-item text-[11px] text-slate-400 mt-4 text-center">
                        Restricted to authorized Pillar Trade staff.
                    </p>
                </div>
            </main>
        </div>
    );
};

export default AdminLogin;
