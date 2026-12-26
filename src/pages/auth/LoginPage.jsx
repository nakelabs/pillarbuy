import React, { useState, useLayoutEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { Eye, EyeOff } from 'lucide-react';
import authService from '@/services/auth.service';
import AuthTradeBackground from '@/components/auth/AuthTradeBackground';
import RoleTruckToggle from '@/components/auth/RoleTruckToggle';

const inputClass =
    'w-full h-12 px-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-950 placeholder:text-slate-400 outline-none transition-colors focus:border-[#24B36B]';

const fontStyle = {
    fontFamily: '"Geist", "Inter", -apple-system, BlinkMacSystemFont, sans-serif',
};

const LoginPage = () => {
    const navigate = useNavigate();
    const pageRef = useRef(null);

    const [formData, setFormData] = useState({
        userType: 'wholesaler',
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [resetNotice, setResetNotice] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const ctx = gsap.context(() => {
            gsap.from('.auth-item', {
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const emailErr = validateField('email', formData.email);
        const passErr = validateField('password', formData.password);
        setTouched({ email: true, password: true });
        setFieldErrors({ email: emailErr, password: passErr });
        if (emailErr || passErr) return;

        setIsLoading(true);

        try {
            await authService.login(formData.email, formData.password, formData.userType);
            if (formData.userType === 'wholesaler') {
                navigate('/dashboard');
            } else {
                navigate('/distributor-dashboard');
            }
        } catch (err) {
            let errorMessage = 'Invalid email or password.';
            if (err.response?.data?.detail) {
                const detail = err.response.data.detail;
                errorMessage = Array.isArray(detail)
                    ? detail.map((item) => item.msg || 'Error').join(', ')
                    : typeof detail === 'object'
                    ? JSON.stringify(detail)
                    : String(detail);
            }
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setTouched((prev) => ({ ...prev, [name]: true }));
        setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched((prev) => ({ ...prev, [name]: true }));
        setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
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
                    to="/signup"
                    className="text-xs font-semibold text-slate-500 hover:text-[#1D955A] transition-colors"
                >
                    Create account
                </Link>
            </header>

            {/* Centered Card */}
            <main className="relative z-10 flex-1 flex items-center justify-center px-6 pb-16">
                <div className="w-full max-w-[420px]">
                    <h1 className="auth-item text-[32px] sm:text-[34px] font-normal tracking-[-0.015em] text-slate-950 mb-6">
                        Sign into your account
                    </h1>

                    <div className="auth-item rounded-2xl bg-[#F4FBF7] border border-[#24B36B]/20 p-6 sm:p-7">
                        {error && (
                            <div className="mb-4 px-3.5 py-2.5 bg-red-50 text-red-700 rounded-xl text-xs border border-red-200">
                                {error}
                            </div>
                        )}

                        {resetNotice && (
                            <div className="mb-4 px-3.5 py-2.5 bg-white text-slate-700 rounded-xl text-xs leading-relaxed border border-[#24B36B]/25">
                                Contact{' '}
                                <a href="mailto:support@pillartrade.com" className="underline font-semibold text-[#1D955A]">
                                    support@pillartrade.com
                                </a>{' '}
                                from your registered email to reset your password.
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="space-y-4">
                            {/* Role Switcher */}
                            <RoleTruckToggle
                                idPrefix="login-type"
                                value={formData.userType}
                                onChange={(type) => setFormData({ ...formData, userType: type })}
                            />

                            <div>
                                <label htmlFor="login-email" className="block text-xs font-medium text-slate-600 mb-1.5">
                                    Email
                                </label>
                                <input
                                    id="login-email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="Enter your email"
                                    className={`${inputClass} ${touched.email && fieldErrors.email ? 'border-red-400' : ''}`}
                                />
                                {touched.email && fieldErrors.email && (
                                    <p className="mt-1 text-[11px] text-red-600">{fieldErrors.email}</p>
                                )}
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label htmlFor="login-password" className="block text-xs font-medium text-slate-600">
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setResetNotice((prev) => !prev)}
                                        className="text-xs text-slate-400 hover:text-[#1D955A] transition-colors cursor-pointer"
                                    >
                                        Forgot?
                                    </button>
                                </div>
                                <div className="relative">
                                    <input
                                        id="login-password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        placeholder="Enter your password"
                                        className={`${inputClass} pr-11 ${touched.password && fieldErrors.password ? 'border-red-400' : ''}`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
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

                            <div className="pt-1 flex flex-col gap-3 items-start">
                                <button
                                    id="login-submit"
                                    type="submit"
                                    disabled={isLoading}
                                    className="px-6 py-2.5 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                                >
                                    {isLoading ? 'Signing in...' : 'Sign in'}
                                </button>

                                <Link
                                    to="/signup"
                                    className="px-4 py-2.5 bg-white hover:bg-[#F0FDF4] border border-slate-200 hover:border-[#24B36B]/40 text-slate-600 hover:text-[#1D955A] rounded-xl text-xs font-medium transition-colors"
                                >
                                    New to Pillar Trade? Create an account
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LoginPage;
