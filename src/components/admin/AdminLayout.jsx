import React from 'react';
import AdminNavbar from './AdminNavbar';

const AdminLayout = ({ children }) => {
    return (
        <div
            className="min-h-screen bg-white text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <AdminNavbar />
            <div className="flex-1 w-full">{children}</div>
        </div>
    );
};

export default AdminLayout;
