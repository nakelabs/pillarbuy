import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, ChevronDown, Menu, X } from 'lucide-react';
import authService from '@/services/auth.service';
import profileService from '@/services/profile.service';

const NAV_ITEMS = [
    { path: '/distributor-dashboard', label: 'Dashboard' },
    { path: '/distributor-orders', label: 'Orders' },
    { path: '/inventory', label: 'Inventory' },
    { path: '/payments', label: 'Payments' },
    { path: '/distributor-wallet', label: 'Wallet' },
];

const DistributorNavbar = () => {
    const location = useLocation();
    const [userData, setUserData] = useState(() => {
        const user = authService.getCurrentUser();
        return {
            fullName: user?.full_name || '',
            businessName: user?.business_name || '',
        };
    });
    const [menuOpen, setMenuOpen] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        profileService
            .getDistributorProfile()
            .then((data) => {
                const name = data.full_name || '';
                const biz = data.distributor_profile?.business_name || '';
                setUserData({ fullName: name, businessName: biz });
                const stored = authService.getCurrentUser() || {};
                localStorage.setItem('user', JSON.stringify({ ...stored, full_name: name, business_name: biz }));
            })
            .catch(() => {});

        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const isActive = (path) =>
        location.pathname === path || (path === '/distributor-orders' && location.pathname.startsWith('/distributor-orders/'));

    return (
        <header
            className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/70"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 gap-4">
                    {/* Brand */}
                    <Link
                        to="/distributor-dashboard"
                        className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity shrink-0"
                    >
                        <span className="text-lg sm:text-xl font-black tracking-tight text-slate-950">Pillar Trade</span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            by
                            <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-3.5 w-auto" />
                        </span>
                    </Link>

                    {/* Center Navigation */}
                    <nav className="hidden md:flex items-center gap-1" aria-label="Distributor navigation">
                        {NAV_ITEMS.map((item) => {
                            const active = isActive(item.path);
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                                        active
                                            ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25'
                                            : 'text-slate-500 hover:text-slate-950 hover:bg-slate-50 border border-transparent'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                        <Link
                            to="/distributor-notifications"
                            className={`flex items-center justify-center w-9 h-9 rounded-xl transition-colors ${
                                isActive('/distributor-notifications')
                                    ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25'
                                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
                            }`}
                            title="Notifications"
                            aria-label="Notifications"
                        >
                            <Bell size={18} />
                        </Link>

                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setMenuOpen(!menuOpen)}
                                className="flex items-center gap-2 h-9 px-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-left transition-colors cursor-pointer"
                            >
                                <span className="text-xs font-medium text-slate-900 max-w-[120px] truncate">
                                    {userData.businessName || userData.fullName || 'Account'}
                                </span>
                                <ChevronDown size={14} className="text-slate-400" />
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200/90 rounded-2xl shadow-lg py-1.5 z-50">
                                    <div className="px-3.5 py-2 border-b border-slate-100 text-xs">
                                        <p className="font-semibold text-slate-950 truncate">{userData.fullName || 'Distributor'}</p>
                                        <p className="text-slate-400 truncate">{userData.businessName || 'Account'}</p>
                                    </div>
                                    <Link
                                        to="/distributor-profile"
                                        onClick={() => setMenuOpen(false)}
                                        className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        Profile
                                    </Link>
                                    <Link
                                        to="/distributor-orders"
                                        onClick={() => setMenuOpen(false)}
                                        className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        Orders
                                    </Link>
                                    <Link
                                        to="/settings"
                                        onClick={() => setMenuOpen(false)}
                                        className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        Settings
                                    </Link>
                                    <div className="border-t border-slate-100 my-1" />
                                    <button
                                        onClick={() => authService.logout()}
                                        className="w-full text-left px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                                    >
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => setMobileNavOpen(!mobileNavOpen)}
                            className="md:hidden w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                            aria-label="Toggle menu"
                        >
                            {mobileNavOpen ? <X size={17} /> : <Menu size={17} />}
                        </button>
                    </div>
                </div>

                {mobileNavOpen && (
                    <div className="md:hidden py-3 border-t border-slate-100 space-y-1">
                        {NAV_ITEMS.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setMobileNavOpen(false)}
                                className={`block px-3 py-2 rounded-xl text-xs font-medium ${
                                    isActive(item.path)
                                        ? 'bg-[#F4FBF7] text-[#1D955A]'
                                        : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </header>
    );
};

export default DistributorNavbar;
