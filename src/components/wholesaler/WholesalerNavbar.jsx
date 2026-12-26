import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Bell, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const NAV_LINKS = [
    { to: '/dashboard', label: 'Catalog' },
    { to: '/orders', label: 'My Orders' },
    { to: '/wallet', label: 'Wallet' },
];

const WholesalerNavbar = () => {
    const { getCartItemsCount } = useCart();
    const location = useLocation();
    const cartCount = getCartItemsCount();

    const isActivePath = (path) =>
        location.pathname === path || (path === '/orders' && location.pathname.startsWith('/orders/'));

    return (
        <header
            className="sticky top-0 z-50 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/70"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <div className="max-w-6xl mx-auto flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                {/* Brand */}
                <Link to="/dashboard" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity shrink-0">
                    <span className="text-lg sm:text-xl font-black tracking-tight text-slate-950">Pillar Trade</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        by
                        <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-3.5 w-auto" />
                    </span>
                </Link>

                {/* Center Navigation */}
                <nav className="flex items-center gap-1" aria-label="Main navigation">
                    {NAV_LINKS.map((item) => {
                        const active = isActivePath(item.to);
                        return (
                            <Link
                                key={item.to}
                                to={item.to}
                                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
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

                {/* Right Action Icons */}
                <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                        to="/cart"
                        className={`relative flex items-center justify-center w-9 h-9 rounded-xl transition-colors ${
                            isActivePath('/cart')
                                ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25'
                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
                        }`}
                        title="Cart"
                        aria-label="Shopping cart"
                    >
                        <ShoppingCart size={18} />
                        {cartCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex min-w-[18px] h-[18px] px-1 items-center justify-center rounded-full bg-[#24B36B] text-[10px] font-semibold text-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <Link
                        to="/notifications"
                        className={`flex items-center justify-center w-9 h-9 rounded-xl transition-colors ${
                            isActivePath('/notifications')
                                ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25'
                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
                        }`}
                        title="Notifications"
                        aria-label="Notifications"
                    >
                        <Bell size={18} />
                    </Link>

                    <Link
                        to="/profile"
                        className={`flex items-center justify-center w-9 h-9 rounded-xl transition-colors ${
                            isActivePath('/profile')
                                ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25'
                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
                        }`}
                        title="Profile"
                        aria-label="Profile"
                    >
                        <User size={18} />
                    </Link>
                </div>
            </div>
        </header>
    );
};

export default WholesalerNavbar;
