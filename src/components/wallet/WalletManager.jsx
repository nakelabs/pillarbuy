import React, { useState, useEffect, useCallback } from 'react';
import {
    ArrowUpRight,
    ArrowDownLeft,
    Building2,
    CheckCircle2,
    Copy,
    RefreshCw,
    AlertCircle,
    Landmark,
} from 'lucide-react';
import walletService from '@/services/wallet.service';
import paymentService from '@/services/payment.service';
import WalletBalanceCard from '@/components/wallet/WalletBalanceCard';
import GlassVectorCard from '@/components/wallet/GlassVectorCard';

const inputClass =
    'w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors';

export default function WalletManager({ navbar }) {
    const [loading, setLoading] = useState(true);
    const [balanceData, setBalanceData] = useState(null);
    const [history, setHistory] = useState([]);
    const [dedicatedAccount, setDedicatedAccount] = useState(null);
    const [banks, setBanks] = useState([]);
    const [toast, setToast] = useState(null);

    const [fundAmount, setFundAmount] = useState('');
    const [fundingLoading, setFundingLoading] = useState(false);

    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [withdrawLoading, setWithdrawLoading] = useState(false);

    const [dvaForm, setDvaForm] = useState({
        preferred_bank: 'wema-bank',
        first_name: '',
        last_name: '',
        phone: '',
    });
    const [assigningDva, setAssigningDva] = useState(false);

    const [bankForm, setBankForm] = useState({
        bankCode: '',
        bankName: '',
        accountNumber: '',
        accountName: '',
    });
    const [resolvingBank, setResolvingBank] = useState(false);
    const [updatingBank, setUpdatingBank] = useState(false);

    const showToast = (type, message) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4500);
    };

    const loadWalletData = useCallback(async () => {
        setLoading(true);
        const [balRes, histRes, dvaRes, banksRes] = await Promise.allSettled([
            walletService.getBalance(),
            walletService.getHistory(),
            walletService.getDedicatedAccount(),
            paymentService.getBankList(),
        ]);

        if (balRes.status === 'fulfilled') setBalanceData(balRes.value);
        if (histRes.status === 'fulfilled') {
            const raw = histRes.value;
            const list = Array.isArray(raw) ? raw : raw?.transactions || raw?.history || raw?.items || [];
            setHistory(list);
        }
        if (dvaRes.status === 'fulfilled') setDedicatedAccount(dvaRes.value);
        if (banksRes.status === 'fulfilled') {
            const rawBanks = banksRes.value;
            const list = Array.isArray(rawBanks) ? rawBanks : rawBanks?.data || rawBanks?.banks || [];
            setBanks(list);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        loadWalletData();
    }, [loadWalletData]);

    const formatMoney = (val) =>
        `₦${Number(val || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const balance =
        balanceData?.balance ?? balanceData?.wallet_balance ?? balanceData?.available_balance ?? 0;

    const handleFundWallet = async (e) => {
        e.preventDefault();
        const amount = Number(fundAmount);
        if (!amount || amount <= 0) {
            showToast('error', 'Enter a valid amount to fund.');
            return;
        }
        setFundingLoading(true);
        try {
            const res = await walletService.initializeFunding(amount);
            const authUrl = res?.authorization_url || res?.data?.authorization_url || res?.checkout_url;
            if (authUrl) {
                window.location.href = authUrl;
                return;
            }
            showToast('success', res?.message || 'Wallet funding initialized.');
            setFundAmount('');
            loadWalletData();
        } catch (err) {
            showToast('error', err.response?.data?.detail || 'Failed to initialize wallet funding.');
        } finally {
            setFundingLoading(false);
        }
    };

    const handleWithdraw = async (e) => {
        e.preventDefault();
        const amount = Number(withdrawAmount);
        if (!amount || amount <= 0) {
            showToast('error', 'Enter a valid withdrawal amount.');
            return;
        }
        setWithdrawLoading(true);
        try {
            const res = await walletService.withdraw(amount);
            showToast('success', res?.message || 'Withdrawal request submitted.');
            setWithdrawAmount('');
            loadWalletData();
        } catch (err) {
            showToast('error', err.response?.data?.detail || 'Withdrawal failed.');
        } finally {
            setWithdrawLoading(false);
        }
    };

    const handleAssignDva = async (e) => {
        e.preventDefault();
        setAssigningDva(true);
        try {
            const res = await walletService.assignDedicatedAccount(dvaForm);
            setDedicatedAccount(res?.data || res);
            showToast('success', 'Dedicated virtual account assigned.');
        } catch (err) {
            showToast('error', err.response?.data?.detail || 'Could not assign virtual account.');
        } finally {
            setAssigningDva(false);
        }
    };

    const handleResolveBank = async () => {
        if (!bankForm.accountNumber || !bankForm.bankCode) {
            showToast('error', 'Select a bank and enter a 10-digit account number.');
            return;
        }
        setResolvingBank(true);
        try {
            const res = await walletService.resolveBank(bankForm.accountNumber, bankForm.bankCode);
            const resolvedName = res?.account_name || res?.data?.account_name || '';
            setBankForm((prev) => ({ ...prev, accountName: resolvedName }));
            if (resolvedName) showToast('success', `Resolved: ${resolvedName}`);
        } catch (err) {
            showToast('error', err.response?.data?.detail || 'Could not resolve bank account.');
        } finally {
            setResolvingBank(false);
        }
    };

    const handleUpdateSettlementBank = async (e) => {
        e.preventDefault();
        if (!bankForm.bankName || !bankForm.accountNumber || !bankForm.accountName) {
            showToast('error', 'Resolve or enter your bank name, account number, and account name.');
            return;
        }
        setUpdatingBank(true);
        try {
            const res = await walletService.updateSettlementBank({
                bankName: bankForm.bankName,
                accountNumber: bankForm.accountNumber,
                accountName: bankForm.accountName,
            });
            showToast('success', res?.message || 'Settlement bank updated.');
        } catch (err) {
            showToast('error', err.response?.data?.detail || 'Failed to update settlement bank.');
        } finally {
            setUpdatingBank(false);
        }
    };

    const copyText = (text) => {
        if (!text) return;
        navigator.clipboard.writeText(String(text));
        showToast('success', 'Copied to clipboard.');
    };

    return (
        <div
            className="min-h-screen bg-white text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            {navbar}

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Simple Header */}
                <div className="flex items-center justify-between gap-4 mb-6">
                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                        Wallet
                    </h1>
                    <button
                        onClick={loadWalletData}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:text-slate-950 hover:border-slate-300 transition-colors cursor-pointer"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>

                {toast && (
                    <div
                        className={`mb-6 p-3.5 rounded-2xl border flex items-center gap-2 text-xs font-medium ${
                            toast.type === 'success'
                                ? 'bg-[#F4FBF7] border-[#24B36B]/25 text-[#1D955A]'
                                : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                    >
                        {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                        <span>{toast.message}</span>
                    </div>
                )}

                {/* Top Row: 3D Liquid Glassmorphism Balance Card + Dedicated Virtual Account */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
                    <div className="lg:col-span-5">
                        <WalletBalanceCard
                            balance={balance}
                            currency={balanceData?.currency || 'NGN (₦)'}
                            transactionCount={history.length}
                            loading={loading}
                        />
                    </div>

                    <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-[#F4FBF7]/60 p-6 flex flex-col justify-between">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-white border border-[#24B36B]/20 flex items-center justify-center text-[#1D955A]">
                                <Landmark size={18} />
                            </div>
                            <div>
                                <h2 className="text-sm font-semibold text-slate-950">Dedicated Virtual Account</h2>
                                <p className="text-xs text-slate-500">Transfer directly to fund your wallet automatically</p>
                            </div>
                        </div>

                        {dedicatedAccount?.account_number ? (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-white border border-slate-200/80">
                                <div>
                                    <p className="text-[11px] font-medium text-slate-400">Bank</p>
                                    <p className="text-sm font-medium text-slate-950 mt-1">
                                        {dedicatedAccount.bank_name || dedicatedAccount.bank?.name || 'Partner Bank'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[11px] font-medium text-slate-400">Account Number</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <p className="text-sm font-semibold font-mono text-slate-950">
                                            {dedicatedAccount.account_number}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => copyText(dedicatedAccount.account_number)}
                                            className="text-slate-400 hover:text-[#1D955A] cursor-pointer transition-colors"
                                            title="Copy account number"
                                            aria-label="Copy account number"
                                        >
                                            <Copy size={14} />
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[11px] font-medium text-slate-400">Account Name</p>
                                    <p className="text-sm font-medium text-slate-950 mt-1">
                                        {dedicatedAccount.account_name || 'Pillar Trade Wallet'}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleAssignDva} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    placeholder="First name"
                                    value={dvaForm.first_name}
                                    onChange={(e) => setDvaForm({ ...dvaForm, first_name: e.target.value })}
                                    className={inputClass}
                                />
                                <input
                                    type="text"
                                    placeholder="Last name"
                                    value={dvaForm.last_name}
                                    onChange={(e) => setDvaForm({ ...dvaForm, last_name: e.target.value })}
                                    className={inputClass}
                                />
                                <input
                                    type="tel"
                                    placeholder="Phone number"
                                    value={dvaForm.phone}
                                    onChange={(e) => setDvaForm({ ...dvaForm, phone: e.target.value })}
                                    className={inputClass}
                                />
                                <button
                                    type="submit"
                                    disabled={assigningDva}
                                    className="h-10 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                                >
                                    {assigningDva ? 'Assigning…' : 'Assign virtual account'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* Fund, Withdraw, and Settlement Bank Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                    <GlassVectorCard>
                        <form onSubmit={handleFundWallet} className="h-full flex flex-col justify-between gap-4">
                            <div className="space-y-3.5">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-[#24B36B]/12 border border-[#24B36B]/20 text-[#1D955A] flex items-center justify-center">
                                        <ArrowDownLeft size={17} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-950">Fund wallet</h3>
                                        <p className="text-[11px] text-slate-400">Instant Paystack top-up</p>
                                    </div>
                                </div>

                                <input
                                    type="number"
                                    min="100"
                                    step="any"
                                    placeholder="Amount (₦)"
                                    value={fundAmount}
                                    onChange={(e) => setFundAmount(e.target.value)}
                                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white/90 text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                                    required
                                />

                                <div className="flex items-center gap-1.5">
                                    {[50000, 100000, 250000].map((preset) => (
                                        <button
                                            key={preset}
                                            type="button"
                                            onClick={() => setFundAmount(String(preset))}
                                            className="flex-1 h-7 rounded-lg bg-white/80 hover:bg-[#F4FBF7] border border-slate-200/80 hover:border-[#24B36B]/30 text-[11px] font-medium text-slate-600 hover:text-[#1D955A] transition-colors cursor-pointer"
                                        >
                                            ₦{preset / 1000}k
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={fundingLoading}
                                className="w-full h-10 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                            >
                                {fundingLoading ? 'Initializing…' : 'Fund via Paystack'}
                            </button>
                        </form>
                    </GlassVectorCard>

                    <GlassVectorCard>
                        <form onSubmit={handleWithdraw} className="h-full flex flex-col justify-between gap-4">
                            <div className="space-y-3.5">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/90 text-slate-700 flex items-center justify-center">
                                        <ArrowUpRight size={17} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-950">Withdraw</h3>
                                        <p className="text-[11px] text-slate-400">Send to settlement bank</p>
                                    </div>
                                </div>

                                <input
                                    type="number"
                                    min="100"
                                    step="any"
                                    placeholder="Amount (₦)"
                                    value={withdrawAmount}
                                    onChange={(e) => setWithdrawAmount(e.target.value)}
                                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white/90 text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                                    required
                                />

                                <p className="text-[11px] text-slate-400 leading-relaxed">
                                    Available to withdraw:{' '}
                                    <span className="font-medium text-slate-700">{formatMoney(balance)}</span>
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={withdrawLoading}
                                className="w-full h-10 rounded-xl border border-slate-200 bg-white/90 text-slate-950 text-xs font-semibold hover:bg-white hover:border-[#24B36B]/40 transition-colors cursor-pointer disabled:opacity-60"
                            >
                                {withdrawLoading ? 'Processing…' : 'Withdraw to bank'}
                            </button>
                        </form>
                    </GlassVectorCard>

                    <GlassVectorCard>
                        <form onSubmit={handleUpdateSettlementBank} className="h-full flex flex-col justify-between gap-4">
                            <div className="space-y-2.5">
                                <div className="flex items-center gap-2.5 mb-1">
                                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/90 text-slate-700 flex items-center justify-center">
                                        <Building2 size={17} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-950">Settlement bank</h3>
                                        <p className="text-[11px] text-slate-400">Verified payout account</p>
                                    </div>
                                </div>

                                {banks.length > 0 ? (
                                    <select
                                        value={bankForm.bankCode}
                                        onChange={(e) => {
                                            const chosen = banks.find((b) => String(b.code) === e.target.value);
                                            setBankForm({
                                                ...bankForm,
                                                bankCode: e.target.value,
                                                bankName: chosen?.name || bankForm.bankName,
                                            });
                                        }}
                                        className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white/90 text-xs text-slate-950 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                                    >
                                        <option value="">Select bank</option>
                                        {banks.map((b) => (
                                            <option key={b.code || b.name} value={b.code || b.name}>
                                                {b.name}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        placeholder="Bank name"
                                        value={bankForm.bankName}
                                        onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                                        className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white/90 text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                                    />
                                )}
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        maxLength={10}
                                        placeholder="10-digit NUBAN"
                                        value={bankForm.accountNumber}
                                        onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                                        className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white/90 text-xs font-mono text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleResolveBank}
                                        disabled={resolvingBank}
                                        className="h-10 px-3.5 rounded-xl bg-[#F4FBF7] border border-[#24B36B]/25 text-xs font-medium text-[#1D955A] hover:bg-[#24B36B] hover:text-white transition-colors cursor-pointer shrink-0"
                                    >
                                        {resolvingBank ? '…' : 'Verify'}
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Account name"
                                    value={bankForm.accountName}
                                    onChange={(e) => setBankForm({ ...bankForm, accountName: e.target.value })}
                                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white/90 text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={updatingBank}
                                className="w-full h-10 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                            >
                                {updatingBank ? 'Saving…' : 'Save bank details'}
                            </button>
                        </form>
                    </GlassVectorCard>
                </div>

                {/* Clean Transaction History */}
                <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-950">Transactions</h2>
                        <span className="text-xs text-slate-400">{history.length} records</span>
                    </div>
                    {history.length === 0 ? (
                        <div className="p-10 text-center text-xs text-slate-400">
                            No wallet transactions yet.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {history.map((tx, idx) => (
                                <div
                                    key={tx.id || tx.reference || idx}
                                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-slate-950 truncate">
                                            {tx.description || tx.reference || 'Wallet Transaction'}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-0.5 capitalize">
                                            {[
                                                tx.type || tx.transaction_type || 'transfer',
                                                tx.created_at ? new Date(tx.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' }) : null,
                                            ]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-sm font-semibold tabular-nums text-slate-950">
                                            {formatMoney(tx.amount)}
                                        </span>
                                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F4FBF7] text-[#1D955A] capitalize">
                                            {tx.status || 'completed'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
