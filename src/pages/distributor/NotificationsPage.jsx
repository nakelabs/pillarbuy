import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Search, Star, Trash2, X } from 'lucide-react';
import DistributorNavbar from '@/components/distributor/DistributorNavbar';

const TABS = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
    { id: 'favorites', label: 'Starred' },
    { id: 'archived', label: 'Archived' },
];

const DistributorNotificationsPage = () => {
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [notifications, setNotifications] = useState([]);

    const toggleFavorite = (id) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, favorite: !n.favorite } : n)),
        );
    };

    const deleteNotification = (id) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    };

    const filteredNotifications = notifications.filter((n) => {
        if (n.archived && activeTab !== 'archived') return false;
        const matchesTab =
            activeTab === 'all' ||
            (activeTab === 'unread' && !n.read) ||
            (activeTab === 'favorites' && n.favorite) ||
            (activeTab === 'archived' && n.archived);
        const matchesSearch =
            !searchQuery.trim() || (n.message || '').toLowerCase().includes(searchQuery.trim().toLowerCase());
        return matchesTab && matchesSearch;
    });

    const unreadCount = notifications.filter((n) => !n.read && !n.archived).length;

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <DistributorNavbar />

            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-baseline justify-between gap-4 mb-6">
                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                        Notifications
                    </h1>
                    <span className="text-xs font-medium text-slate-400">
                        {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                    </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div className="relative flex-1 max-w-sm">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search notifications…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-10 pl-9 pr-8 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                aria-label="Clear search"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                        {TABS.map((tab) => {
                            const active = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                        active
                                            ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/30'
                                            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {filteredNotifications.length === 0 ? (
                        <div className="py-16 px-4 text-center">
                            <div className="w-11 h-11 bg-[#F4FBF7] text-[#1D955A] rounded-xl border border-[#24B36B]/20 flex items-center justify-center mx-auto mb-3">
                                <Bell size={20} />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-950 mb-1">No notifications yet</h3>
                            <p className="text-xs text-slate-400 mb-5 max-w-xs mx-auto">
                                New wholesale orders, payout updates, and stock alerts will appear here.
                            </p>
                            <Link
                                to="/distributor-dashboard"
                                className="inline-flex items-center px-4 py-2 bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold rounded-xl transition-colors"
                            >
                                Back to overview
                            </Link>
                        </div>
                    ) : (
                        filteredNotifications.map((notification) => (
                            <div
                                key={notification.id}
                                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                            >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                    <span
                                        className={`w-2 h-2 rounded-full shrink-0 ${
                                            !notification.read ? 'bg-[#24B36B]' : 'bg-slate-200'
                                        }`}
                                    />
                                    <button
                                        onClick={() => toggleFavorite(notification.id)}
                                        className="shrink-0 text-slate-300 hover:text-amber-500 transition-colors cursor-pointer"
                                        aria-label="Toggle star"
                                    >
                                        <Star
                                            size={15}
                                            className={notification.favorite ? 'fill-amber-400 text-amber-400' : ''}
                                        />
                                    </button>
                                    <p className="text-xs text-slate-700 truncate">{notification.message}</p>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    {notification.time && (
                                        <span className="text-[11px] text-slate-400">{notification.time}</span>
                                    )}
                                    <button
                                        onClick={() => deleteNotification(notification.id)}
                                        className="w-7 h-7 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                                        aria-label="Delete notification"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>
        </div>
    );
};

export default DistributorNotificationsPage;
