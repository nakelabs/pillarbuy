import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, X } from 'lucide-react';

const NAVIGATION = [
    {
        section: 'Users',
        items: [
            { name: 'Wholesalers', path: '/admin/wholesalers' },
            { name: 'Distributors', path: '/admin/distributors' },
            { name: 'Approvals', path: '/admin/approvals' },
        ],
    },
    {
        section: 'Operations',
        items: [
            { name: 'Orders', path: '/admin/orders' },
            { name: 'Payments', path: '/admin/payments' },
            { name: 'SLA Monitor', path: '/admin/sla' },
        ],
    },
    {
        section: 'Tools',
        items: [
            { name: 'Categories', path: '/admin/categories' },
            { name: 'Manual Override', path: '/admin/override' },
            { name: 'Code Reset', path: '/admin/codes' },
        ],
    },
];

const AdminNavbar = () => {
    const location = useLocation();
    const [openDropdown, setOpenDropdown] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const navRef = useRef(null);

    useEffect(() => {
        const handleOutside = (e) => {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setOpenDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const isActivePath = (path) => location.pathname === path;
    const isDashboard = location.pathname === '/admin' || location.pathname === '/admin/dashboard';
    const isActiveSection = (section) => section.items.some((item) => location.pathname === item.path);

    return (
        <header
            ref={navRef}
            className="sticky top-0 z-50 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/70"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <div className="max-w-7xl mx-auto flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                {/* Brand */}
                <Link to="/admin/dashboard" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity shrink-0">
                    <span className="text-lg sm:text-xl font-black tracking-tight text-slate-950">Pillar Trade</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        by
                        <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-3.5 w-auto" />
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center gap-1.5" aria-label="Admin navigation">
                    <Link
                        to="/admin/dashboard"
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                            isDashboard
                                ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25'
                                : 'text-slate-500 hover:text-slate-950 hover:bg-slate-50 border border-transparent'
                        }`}
                    >
                        Overview
                    </Link>

                    {NAVIGATION.map((group) => {
                        const active = isActiveSection(group);
                        const isOpen = openDropdown === group.section;
                        return (
                            <div key={group.section} className="relative">
                                <button
                                    type="button"
                                    onClick={() => setOpenDropdown(isOpen ? null : group.section)}
                                    className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                        active
                                            ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25'
                                            : 'text-slate-500 hover:text-slate-950 hover:bg-slate-50 border border-transparent'
                                    }`}
                                >
                                    <span>{group.section}</span>
                                    <ChevronDown size={13} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {isOpen && (
                                    <div className="absolute top-full left-0 mt-1.5 w-48 bg-white rounded-2xl shadow-lg border border-slate-200/90 py-1.5 z-50">
                                        {group.items.map((item) => (
                                            <Link
                                                key={item.path}
                                                to={item.path}
                                                onClick={() => setOpenDropdown(null)}
                                                className={`block px-3.5 py-2 text-xs font-medium transition-colors ${
                                                    isActivePath(item.path)
                                                        ? 'bg-[#F4FBF7] text-[#1D955A]'
                                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                                                }`}
                                            >
                                                {item.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* Right Controls */}
                <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline-flex text-[11px] font-medium text-[#1D955A] bg-[#F4FBF7] border border-[#24B36B]/25 px-2.5 py-1 rounded-full">
                        Admin
                    </span>
                    <Link
                        to="/admin/login"
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50/60 transition-colors"
                        title="Sign out"
                    >
                        <LogOut size={14} />
                        <span className="hidden sm:inline">Sign out</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        aria-label="Toggle admin menu"
                    >
                        {mobileOpen ? <X size={17} /> : <Menu size={17} />}
                    </button>
                </div>
            </div>

            {mobileOpen && (
                <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-2">
                    <Link
                        to="/admin/dashboard"
                        onClick={() => setMobileOpen(false)}
                        className={`block px-3 py-2 rounded-xl text-xs font-medium ${
                            isDashboard ? 'bg-[#F4FBF7] text-[#1D955A]' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        Overview
                    </Link>
                    {NAVIGATION.map((group) => (
                        <div key={group.section} className="pt-1">
                            <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                                {group.section}
                            </p>
                            {group.items.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileOpen(false)}
                                    className={`block px-3 py-2 rounded-xl text-xs font-medium ${
                                        isActivePath(item.path)
                                            ? 'bg-[#F4FBF7] text-[#1D955A]'
                                            : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </header>
    );
};

export default AdminNavbar;
