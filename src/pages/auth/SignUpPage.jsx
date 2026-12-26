import React, { useState, useLayoutEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { Eye, EyeOff } from 'lucide-react';
import AuthTradeBackground from '@/components/auth/AuthTradeBackground';
import RoleTruckToggle from '@/components/auth/RoleTruckToggle';

const inputClass =
    'w-full h-12 px-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-950 placeholder:text-slate-400 outline-none transition-colors focus:border-[#24B36B]';

const fontStyle = {
    fontFamily: '"Geist", "Inter", -apple-system, BlinkMacSystemFont, sans-serif',
};

const SignUpPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const pageRef = useRef(null);

    const roleParam = searchParams.get('role');
    const initialRole = roleParam === 'distributor' ? 'distributor' : 'wholesaler';

    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        userType: initialRole,
        password: '',
    });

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
        if (name === 'fullName') {
            if (!value?.trim()) return 'Full name is required';
            if (value.trim().length < 2) return 'Enter your full name';
            return '';
        }
        if (name === 'email') {
            if (!value?.trim()) return 'Email is required';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email address';
            return '';
        }
        if (name === 'password') {
            if (!value) return 'Password is required';
            if (value.length < 8) return 'Password must be at least 8 characters';
            return '';
        }
        return '';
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

    const handleContinue = (e) => {
        e.preventDefault();
        const nameErr = validateField('fullName', formData.fullName);
        const emailErr = validateField('email', formData.email);
        setTouched((prev) => ({ ...prev, fullName: true, email: true }));
        setFieldErrors((prev) => ({ ...prev, fullName: nameErr, email: emailErr }));
        if (!nameErr && !emailErr) setStep(2);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const passErr = validateField('password', formData.password);
        setTouched((prev) => ({ ...prev, password: true }));
        setFieldErrors((prev) => ({ ...prev, password: passErr }));
        if (passErr) return;

        navigate('/onboarding', {
            state: {
                initialData: {
                    ...formData,
                    ownerFullName: formData.fullName,
                    ownerEmail: formData.email,
                },
            },
        });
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
                    Sign in
                </Link>
            </header>

            {/* Centered Card */}
            <main className="relative z-10 flex-1 flex items-center justify-center px-6 pb-16">
                <div className="w-full max-w-[420px]">
                    <div className="auth-item flex items-center justify-between mb-6">
                        <h1 className="text-[32px] sm:text-[34px] font-normal tracking-[-0.015em] text-slate-950">
                            {step === 1 ? 'Create your account' : 'Secure your account'}
                        </h1>
                        <span className="text-xs font-semibold text-[#1D955A] bg-[#F0FDF4] border border-[#24B36B]/25 px-2.5 py-1 rounded-full">
                            {step}/2
                        </span>
                    </div>

                    <div className="auth-item rounded-2xl bg-[#F4FBF7] border border-[#24B36B]/20 p-6 sm:p-7">
                        {step === 1 && (
                            <form onSubmit={handleContinue} noValidate className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                        I am signing up as
                                    </label>
                                    <RoleTruckToggle
                                        idPrefix="signup-type"
                                        value={formData.userType}
                                        onChange={(type) => setFormData({ ...formData, userType: type })}
                                    />
                                    <p className="mt-1.5 text-[11px] text-slate-500">
                                        {formData.userType === 'wholesaler'
                                            ? 'Buy bulk wholesale stock with escrow protection.'
                                            : 'List verified inventory and fulfill bulk orders.'}
                                    </p>
                                </div>

                                <div>
                                    <label htmlFor="signup-name" className="block text-xs font-medium text-slate-600 mb-1.5">
                                        Full name
                                    </label>
                                    <input
                                        id="signup-name"
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        placeholder="Enter your full name"
                                        className={`${inputClass} ${touched.fullName && fieldErrors.fullName ? 'border-red-400' : ''}`}
                                    />
                                    {touched.fullName && fieldErrors.fullName && (
                                        <p className="mt-1 text-[11px] text-red-600">{fieldErrors.fullName}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="signup-email" className="block text-xs font-medium text-slate-600 mb-1.5">
                                        Email
                                    </label>
                                    <input
                                        id="signup-email"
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

                                <div className="pt-1 flex flex-col gap-3 items-start">
                                    <button
                                        id="signup-continue"
                                        type="submit"
                                        className="px-6 py-2.5 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer"
                                    >
                                        Continue
                                    </button>

                                    <Link
                                        to="/login"
                                        className="px-4 py-2.5 bg-white hover:bg-[#F0FDF4] border border-slate-200 hover:border-[#24B36B]/40 text-slate-600 hover:text-[#1D955A] rounded-xl text-xs font-medium transition-colors"
                                    >
                                        Already have an account? Sign in
                                    </Link>
                                </div>
                            </form>
                        )}

                        {step === 2 && (
                            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                                <div>
                                    <label htmlFor="signup-password" className="block text-xs font-medium text-slate-600 mb-1.5">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="signup-password"
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            placeholder="At least 8 characters"
                                            autoFocus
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
                                    {touched.password && fieldErrors.password ? (
                                        <p className="text-[11px] text-red-600 mt-1.5">{fieldErrors.password}</p>
                                    ) : (
                                        <p
                                            className={`text-xs mt-1.5 transition-colors ${
                                                formData.password.length >= 8 ? 'text-[#1D955A] font-medium' : 'text-slate-400'
                                            }`}
                                        >
                                            Minimum 8 characters
                                        </p>
                                    )}
                                </div>

                                <div className="pt-1 flex items-center gap-3">
                                    <button
                                        id="signup-submit"
                                        type="submit"
                                        className="px-6 py-2.5 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer"
                                    >
                                        Continue to setup
                                    </button>
                                    <button
                                        id="signup-back"
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="px-4 py-2.5 bg-white hover:bg-[#F0FDF4] border border-slate-200 text-slate-600 hover:text-slate-950 rounded-xl text-sm font-medium transition-colors cursor-pointer"
                                    >
                                        Back
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SignUpPage;
