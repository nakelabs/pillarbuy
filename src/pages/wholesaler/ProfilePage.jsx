import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Check,
    Copy,
    CheckCheck,
    Download,
    Edit2,
    ExternalLink,
    FileText,
    LogOut,
    MapPin,
} from 'lucide-react';
import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import GlassVectorCard from '@/components/wallet/GlassVectorCard';
import profileService from '@/services/profile.service';
import authService from '@/services/auth.service';
import orderService from '@/services/order.service';

const inputClass =
    'w-full h-10 px-3.5 text-xs bg-slate-50/70 border border-slate-200 rounded-xl text-slate-950 focus:bg-white focus:border-[#24B36B] outline-none transition-colors';

const ProfilePage = () => {
    const navigate = useNavigate();
    const currentUser = authService.getCurrentUser();

    const [loading, setLoading] = useState(true);
    const [savingSection, setSavingSection] = useState(null);
    const [toastMessage, setToastMessage] = useState({ type: '', text: '' });
    const [copiedField, setCopiedField] = useState(null);
    const [exportingData, setExportingData] = useState(false);

    const [isEditing, setIsEditing] = useState({
        details: false,
        bank: false,
    });

    const [profileData, setProfileData] = useState({
        fullName: '',
        email: currentUser?.email || '',
        phone: '',
        role: currentUser?.userType || 'Wholesaler',
        isVerified: false,
        businessName: '',
        cacRegistrationNumber: '',
        businessAddress: '',
        businessPhone: '',
        businessEmail: '',
        tin: '',
        bankName: '',
        accountName: '',
        accountNumber: '',
        cacCertificateUrl: '',
        tinCertificateUrl: '',
        utilityBillUrl: '',
    });

    const [profileBackup, setProfileBackup] = useState(null);

    const showToast = (type, text) => {
        setToastMessage({ type, text });
        setTimeout(() => setToastMessage({ type: '', text: '' }), 4000);
    };

    const fetchProfile = useCallback(async () => {
        try {
            setLoading(true);
            const data = await profileService.getProfile();
            const profile = data.wholesaler_profile || data.distributor_profile || {};

            setProfileData({
                fullName: data.full_name || profile.owner_full_name || '',
                email: data.email || currentUser?.email || profile.business_email || '',
                phone: data.phone || profile.business_phone || profile.owner_phone || '',
                role: data.role || currentUser?.userType || 'Wholesaler',
                isVerified: Boolean(profile.is_verified),
                businessName: profile.business_name || '',
                cacRegistrationNumber: profile.cac_registration_number || '',
                businessAddress: profile.business_address || '',
                businessPhone: profile.business_phone || '',
                businessEmail: profile.business_email || '',
                tin: profile.tin || '',
                bankName: profile.bank_name || '',
                accountName: profile.account_name || '',
                accountNumber: profile.account_number || '',
                cacCertificateUrl: profile.cac_certificate_url || '',
                tinCertificateUrl: profile.tin_certificate_url || '',
                utilityBillUrl: profile.utility_bill_url || '',
            });
        } catch (err) {
            console.error('Failed to load profile:', err);
            showToast('error', 'Unable to load profile details');
        } finally {
            setLoading(false);
        }
    }, [currentUser?.email, currentUser?.userType]);

    useEffect(() => {
        if (!authService.isAuthenticated()) {
            navigate('/login');
            return;
        }
        fetchProfile();
    }, [fetchProfile, navigate]);

    const handleCopy = (text, fieldName) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setCopiedField(fieldName);
        setTimeout(() => setCopiedField(null), 2000);
        showToast('success', `Copied ${fieldName}`);
    };

    const startEditing = (section) => {
        setProfileBackup({ ...profileData });
        setIsEditing((prev) => ({ ...prev, [section]: true }));
    };

    const cancelEditing = (section) => {
        if (profileBackup) setProfileData(profileBackup);
        setProfileBackup(null);
        setIsEditing((prev) => ({ ...prev, [section]: false }));
    };

    const saveSection = async (section) => {
        try {
            setSavingSection(section);
            const payload =
                section === 'details'
                    ? {
                          full_name: profileData.fullName,
                          phone: profileData.phone,
                          business_name: profileData.businessName,
                          cac_registration_number: profileData.cacRegistrationNumber,
                          business_address: profileData.businessAddress,
                          business_phone: profileData.businessPhone,
                          business_email: profileData.businessEmail,
                          tin: profileData.tin,
                          wholesaler_profile: {
                              business_name: profileData.businessName,
                              cac_registration_number: profileData.cacRegistrationNumber,
                              business_address: profileData.businessAddress,
                              business_phone: profileData.businessPhone,
                              business_email: profileData.businessEmail,
                              tin: profileData.tin,
                          },
                      }
                    : {
                          bank_name: profileData.bankName,
                          account_name: profileData.accountName,
                          account_number: profileData.accountNumber,
                          wholesaler_profile: {
                              bank_name: profileData.bankName,
                              account_name: profileData.accountName,
                              account_number: profileData.accountNumber,
                          },
                      };

            await profileService.updateProfile(payload);
            setProfileBackup(null);
            setIsEditing((prev) => ({ ...prev, [section]: false }));
            showToast('success', 'Profile updated');
            fetchProfile();
        } catch (err) {
            console.error('Failed to update profile:', err);
            showToast('error', err?.response?.data?.detail || 'Failed to save changes');
        } finally {
            setSavingSection(null);
        }
    };

    const handleFieldChange = (field, value) => {
        setProfileData((prev) => ({ ...prev, [field]: value }));
    };

    const handleExportOrders = async () => {
        try {
            setExportingData(true);
            const orders = await orderService.getMyOrders();
            const orderList = Array.isArray(orders) ? orders : orders?.items || orders?.data || [];

            if (orderList.length === 0) {
                showToast('error', 'No orders available to export');
                return;
            }

            const headers = ['Order ID', 'Date', 'Status', 'Total (NGN)', 'Delivery Address'];
            const rows = orderList.map((o) => [
                o.id || o.order_id || 'N/A',
                o.created_at ? new Date(o.created_at).toLocaleDateString() : 'N/A',
                o.status || 'Pending',
                o.total_amount || o.total || 0,
                `"${(o.delivery_address || '').replace(/"/g, '""')}"`,
            ]);

            const csvContent =
                'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
            const link = document.createElement('a');
            link.setAttribute('href', encodeURI(csvContent));
            link.setAttribute('download', `pillartrade_orders_${Date.now()}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showToast('success', 'Orders exported');
        } catch (err) {
            console.error('Failed to export orders:', err);
            showToast('error', 'Failed to export orders');
        } finally {
            setExportingData(false);
        }
    };

    const renderValue = (val) =>
        val && val.toString().trim() !== '' ? val : <span className="text-slate-400 font-normal">Not provided</span>;

    const getInitials = () => {
        if (profileData.fullName) {
            const parts = profileData.fullName.trim().split(' ');
            if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
            return parts[0][0].toUpperCase();
        }
        return profileData.email ? profileData.email[0].toUpperCase() : 'U';
    };

    if (loading) {
        return (
            <div className="bg-white min-h-screen flex flex-col" style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}>
                <WholesalerNavbar />
                <div className="flex-1 flex flex-col items-center justify-center p-8">
                    <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mb-3" />
                    <p className="text-xs text-slate-400 font-medium">Loading profile…</p>
                </div>
            </div>
        );
    }

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <WholesalerNavbar />

            {toastMessage.text && (
                <div className="fixed bottom-6 right-6 z-50">
                    <div
                        className={`px-4 py-2.5 rounded-xl border text-xs font-medium shadow-md ${
                            toastMessage.type === 'success'
                                ? 'bg-[#F4FBF7] text-[#1D955A] border-[#24B36B]/30'
                                : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                    >
                        {toastMessage.text}
                    </div>
                </div>
            )}

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                        Profile
                    </h1>

                    <button
                        onClick={() => authService.logout()}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50/60 transition-colors cursor-pointer"
                    >
                        <LogOut size={14} />
                        <span>Sign out</span>
                    </button>
                </div>

                {/* Identity Header (3D Vector Glass Card) */}
                <GlassVectorCard>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-[#24B36B] text-white flex items-center justify-center text-lg font-semibold shrink-0">
                                {getInitials()}
                            </div>
                            <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <h2 className="text-lg font-semibold text-slate-950">
                                        {profileData.fullName || 'Account'}
                                    </h2>
                                    {profileData.isVerified ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/90 text-[#1D955A] border border-[#24B36B]/25">
                                            <Check size={11} />
                                            Verified
                                        </span>
                                    ) : (
                                        <Link
                                            to="/verify-documents"
                                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200/80 hover:bg-amber-100 transition-colors"
                                        >
                                            Verify documents
                                        </Link>
                                    )}
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5 capitalize">
                                    {[profileData.businessName, profileData.role].filter(Boolean).join(' · ')}
                                </p>
                                {profileData.businessAddress && (
                                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                                        <MapPin size={12} />
                                        <span>{profileData.businessAddress}</span>
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </GlassVectorCard>

                {/* Personal & Business Details */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            Account &amp; Business Details
                        </h2>
                        {isEditing.details ? (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => cancelEditing('details')}
                                    className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => saveSection('details')}
                                    disabled={savingSection === 'details'}
                                    className="h-8 px-3.5 rounded-lg bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-medium cursor-pointer disabled:opacity-60"
                                >
                                    {savingSection === 'details' ? 'Saving…' : 'Save'}
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => startEditing('details')}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-50 cursor-pointer"
                            >
                                <Edit2 size={12} />
                                <span>Edit</span>
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {[
                            { key: 'fullName', label: 'Full name' },
                            { key: 'email', label: 'Email', readOnly: true },
                            { key: 'phone', label: 'Phone' },
                            { key: 'businessName', label: 'Business name' },
                            { key: 'businessAddress', label: 'Business address' },
                            { key: 'cacRegistrationNumber', label: 'CAC number' },
                            { key: 'tin', label: 'TIN' },
                            { key: 'businessPhone', label: 'Business phone' },
                            { key: 'businessEmail', label: 'Business email' },
                        ].map((field) => (
                            <div key={field.key}>
                                <span className="block text-[11px] font-medium text-slate-400 mb-1">
                                    {field.label}
                                </span>
                                {isEditing.details && !field.readOnly ? (
                                    <input
                                        type="text"
                                        value={profileData[field.key]}
                                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                        className={inputClass}
                                    />
                                ) : (
                                    <p className="text-xs font-medium text-slate-950 break-words">
                                        {renderValue(profileData[field.key])}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bank Details */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            Bank Details
                        </h2>
                        {isEditing.bank ? (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => cancelEditing('bank')}
                                    className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => saveSection('bank')}
                                    disabled={savingSection === 'bank'}
                                    className="h-8 px-3.5 rounded-lg bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-medium cursor-pointer disabled:opacity-60"
                                >
                                    {savingSection === 'bank' ? 'Saving…' : 'Save'}
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => startEditing('bank')}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-50 cursor-pointer"
                            >
                                <Edit2 size={12} />
                                <span>Edit</span>
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        <div>
                            <span className="block text-[11px] font-medium text-slate-400 mb-1">Bank name</span>
                            {isEditing.bank ? (
                                <input
                                    type="text"
                                    value={profileData.bankName}
                                    onChange={(e) => handleFieldChange('bankName', e.target.value)}
                                    className={inputClass}
                                />
                            ) : (
                                <p className="text-xs font-medium text-slate-950">{renderValue(profileData.bankName)}</p>
                            )}
                        </div>

                        <div>
                            <span className="block text-[11px] font-medium text-slate-400 mb-1">Account name</span>
                            {isEditing.bank ? (
                                <input
                                    type="text"
                                    value={profileData.accountName}
                                    onChange={(e) => handleFieldChange('accountName', e.target.value)}
                                    className={inputClass}
                                />
                            ) : (
                                <p className="text-xs font-medium text-slate-950">{renderValue(profileData.accountName)}</p>
                            )}
                        </div>

                        <div>
                            <span className="block text-[11px] font-medium text-slate-400 mb-1">Account number</span>
                            {isEditing.bank ? (
                                <input
                                    type="text"
                                    value={profileData.accountNumber}
                                    onChange={(e) => handleFieldChange('accountNumber', e.target.value)}
                                    className={`${inputClass} font-mono`}
                                />
                            ) : (
                                <div className="flex items-center gap-2">
                                    <p className="text-xs font-medium font-mono text-slate-950">
                                        {renderValue(profileData.accountNumber)}
                                    </p>
                                    {profileData.accountNumber && (
                                        <button
                                            onClick={() => handleCopy(profileData.accountNumber, 'Account Number')}
                                            className="text-slate-400 hover:text-[#1D955A] cursor-pointer"
                                            title="Copy account number"
                                            aria-label="Copy account number"
                                        >
                                            {copiedField === 'Account Number' ? (
                                                <CheckCheck size={13} className="text-[#1D955A]" />
                                            ) : (
                                                <Copy size={13} />
                                            )}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Documents & Order Export */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    <div className="md:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5">
                        <div className="flex items-center justify-between mb-3.5">
                            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Verification Documents
                            </h2>
                            <Link
                                to="/verify-documents"
                                className="text-xs font-medium text-[#1D955A] hover:underline"
                            >
                                Update documents
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {[
                                { label: 'CAC Certificate', url: profileData.cacCertificateUrl },
                                { label: 'TIN Certificate', url: profileData.tinCertificateUrl },
                                { label: 'Utility Bill', url: profileData.utilityBillUrl },
                            ].map((doc) => (
                                <div key={doc.label} className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-100">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <FileText size={14} className="text-slate-400" />
                                        <span className="text-xs font-medium text-slate-900">{doc.label}</span>
                                    </div>
                                    {doc.url ? (
                                        <a
                                            href={doc.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D955A] hover:underline"
                                        >
                                            <span>View</span>
                                            <ExternalLink size={11} />
                                        </a>
                                    ) : (
                                        <span className="text-[11px] text-slate-400">Not uploaded</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="md:col-span-4 bg-[#F4FBF7]/70 rounded-2xl border border-[#24B36B]/15 p-5 flex flex-col justify-between gap-4">
                        <div>
                            <h2 className="text-xs font-semibold text-slate-950 mb-1">Order History</h2>
                            <p className="text-xs text-slate-500">Download your orders as CSV.</p>
                        </div>
                        <button
                            onClick={handleExportOrders}
                            disabled={exportingData}
                            className="w-full h-9 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                        >
                            <Download size={13} />
                            <span>{exportingData ? 'Exporting…' : 'Export CSV'}</span>
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ProfilePage;
