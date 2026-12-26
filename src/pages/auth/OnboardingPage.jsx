import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Check,
    FileText,
    Trash2,
    UploadCloud,
} from 'lucide-react';
import authService from '@/services/auth.service';
import paymentService from '@/services/payment.service';
import AuthTradeBackground from '@/components/auth/AuthTradeBackground';

const FALLBACK_BANKS = [
    'Access Bank',
    'Citibank Nigeria',
    'Ecobank Nigeria',
    'Fidelity Bank',
    'First Bank of Nigeria',
    'First City Monument Bank (FCMB)',
    'Globus Bank',
    'Guaranty Trust Bank (GTBank)',
    'Heritage Bank',
    'Jaiz Bank',
    'Keystone Bank',
    'Kuda Bank',
    'Moniepoint MFB',
    'Opay',
    'Palmpay',
    'Parallex Bank',
    'Polaris Bank',
    'PremiumTrust Bank',
    'Providus Bank',
    'Stanbic IBTC Bank',
    'Standard Chartered Bank',
    'Sterling Bank',
    'SunTrust Bank',
    'Taj Bank',
    'Titan Trust Bank',
    'Union Bank of Nigeria',
    'United Bank for Africa (UBA)',
    'Unity Bank',
    'Wema Bank',
    'Zenith Bank',
];

const STEPS = [
    { number: 1, title: 'Business' },
    { number: 2, title: 'Owner & Bank' },
    { number: 3, title: 'Documents' },
];

const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${sizes[i]}`;
};

function Field({ label, error, children }) {
    return (
        <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{label}</label>
            {children}
            {error && (
                <p className="mt-1 text-[11px] text-red-600 flex items-center gap-1">
                    <AlertCircle size={12} />
                    <span>{error}</span>
                </p>
            )}
        </div>
    );
}

function DocUploadRow({ label, hint, file, error, onSelect, onRemove }) {
    return (
        <div className="rounded-xl bg-white border border-slate-200/90 p-3.5">
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-950">{label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                        {file ? `${file.name} · ${formatFileSize(file.size)}` : hint}
                    </p>
                </div>

                {file ? (
                    <div className="flex items-center gap-2 shrink-0">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D955A] bg-[#F4FBF7] px-2.5 py-1 rounded-full">
                            <FileText size={12} />
                            Ready
                        </span>
                        <button
                            type="button"
                            onClick={onRemove}
                            className="w-8 h-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                            title="Remove file"
                            aria-label={`Remove ${label}`}
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                ) : (
                    <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#F4FBF7] hover:bg-[#24B36B] text-[#1D955A] hover:text-white border border-[#24B36B]/25 text-xs font-medium transition-colors cursor-pointer shrink-0">
                        <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={(e) => onSelect(e.target.files?.[0])}
                            className="hidden"
                        />
                        <UploadCloud size={13} />
                        <span>Upload</span>
                    </label>
                )}
            </div>

            {error && (
                <p className="mt-2 text-[11px] text-red-600 flex items-center gap-1">
                    <AlertCircle size={12} />
                    <span>{error}</span>
                </p>
            )}
        </div>
    );
}

const OnboardingPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const initialData = location.state?.initialData || {};

    const [currentStep, setCurrentStep] = useState(1);
    const [bankOptions, setBankOptions] = useState(FALLBACK_BANKS);
    const [isLoading, setIsLoading] = useState(false);
    const [globalError, setGlobalError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [touchedFields, setTouchedFields] = useState({});

    const [formData, setFormData] = useState({
        userType: initialData.userType || 'wholesaler',
        businessName: initialData.businessName || '',
        cacNumber: initialData.cacNumber || '',
        businessAddress: initialData.businessAddress || '',
        businessPhone: initialData.businessPhone || '',
        businessEmail: initialData.businessEmail || initialData.email || '',
        tin: initialData.tin || '',
        ownerFullName: initialData.ownerFullName || initialData.fullName || '',
        ownerPhone: initialData.ownerPhone || initialData.phone || '',
        ownerEmail: initialData.ownerEmail || initialData.email || '',
        bankName: initialData.bankName || '',
        accountName: initialData.accountName || '',
        accountNumber: initialData.accountNumber || '',
        cacCertificate: null,
        tinCertificate: null,
        utilityBill: null,
        password: initialData.password || '',
    });

    useEffect(() => {
        paymentService
            .getBankList()
            .then((res) => {
                const raw = Array.isArray(res) ? res : res?.data || res?.banks || [];
                const names = raw.map((b) => (typeof b === 'string' ? b : b?.name)).filter(Boolean);
                if (names.length > 0) setBankOptions(names);
            })
            .catch(() => {});
    }, []);

    const validateField = (name, value) => {
        switch (name) {
            case 'businessName':
                if (!value?.trim()) return 'Business name is required';
                if (value.trim().length < 2) return 'Must be at least 2 characters';
                return '';
            case 'cacNumber':
                if (!value?.trim()) return 'CAC number is required';
                if (value.trim().length < 3) return 'Enter a valid CAC number';
                return '';
            case 'businessAddress':
                return !value?.trim() ? 'Business address is required' : '';
            case 'businessPhone':
            case 'ownerPhone':
                if (!value?.trim()) return 'Phone number is required';
                if (
                    !/^(\+?234|0)[789][01]\d{8}$/.test(value.replace(/\s+/g, '')) &&
                    value.replace(/\D/g, '').length < 10
                ) {
                    return 'Enter a valid phone number';
                }
                return '';
            case 'businessEmail':
            case 'ownerEmail':
                if (!value?.trim()) return 'Email is required';
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email';
                return '';
            case 'ownerFullName':
                return !value?.trim() ? 'Full name is required' : '';
            case 'tin':
                return !value?.trim() ? 'TIN is required' : '';
            case 'bankName':
                return !value?.trim() ? 'Select a bank' : '';
            case 'accountName':
                return !value?.trim() ? 'Account name is required' : '';
            case 'accountNumber':
                if (!value?.trim()) return 'Account number is required';
                if (!/^\d{10}$/.test(value.trim())) return 'Must be 10 digits';
                return '';
            default:
                return '';
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setTouchedFields((prev) => ({ ...prev, [name]: true }));
        setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouchedFields((prev) => ({ ...prev, [name]: true }));
        setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleFileChange = (name, file) => {
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) {
            setFieldErrors((prev) => ({ ...prev, [name]: 'File exceeds 10MB limit' }));
            return;
        }
        const ext = file.name.split('.').pop().toLowerCase();
        if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) {
            setFieldErrors((prev) => ({ ...prev, [name]: 'Upload a PDF, PNG, or JPG file' }));
            return;
        }
        setFieldErrors((prev) => ({ ...prev, [name]: '' }));
        setFormData((prev) => ({ ...prev, [name]: file }));
    };

    const validateStep = (stepNumber) => {
        const errors = {};
        const stepFields =
            stepNumber === 1
                ? ['businessName', 'cacNumber', 'businessPhone', 'businessEmail', 'businessAddress']
                : stepNumber === 2
                ? ['ownerFullName', 'ownerPhone', 'ownerEmail', 'tin', 'bankName', 'accountNumber', 'accountName']
                : [];

        stepFields.forEach((f) => {
            const err = validateField(f, formData[f]);
            if (err) errors[f] = err;
        });

        if (stepNumber === 3) {
            if (!formData.cacCertificate) errors.cacCertificate = 'CAC certificate is required';
            if (!formData.tinCertificate) errors.tinCertificate = 'TIN certificate is required';
            if (!formData.utilityBill) errors.utilityBill = 'Utility bill is required';
        }

        const touched = {};
        stepFields.forEach((f) => {
            touched[f] = true;
        });
        setTouchedFields((prev) => ({ ...prev, ...touched }));
        setFieldErrors((prev) => ({ ...prev, ...errors }));
        return Object.keys(errors).length === 0;
    };

    const handleNext = () => {
        setGlobalError('');
        if (validateStep(currentStep)) {
            setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handlePrevious = () => {
        setGlobalError('');
        setCurrentStep((prev) => Math.max(prev - 1, 1));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const API_FIELD_MAP = {
        business_name: { field: 'businessName', step: 1 },
        cac_registration_number: { field: 'cacNumber', step: 1 },
        business_phone: { field: 'businessPhone', step: 1 },
        business_email: { field: 'businessEmail', step: 1 },
        business_address: { field: 'businessAddress', step: 1 },
        owner_full_name: { field: 'ownerFullName', step: 2 },
        owner_phone: { field: 'ownerPhone', step: 2 },
        owner_email: { field: 'ownerEmail', step: 2 },
        tin: { field: 'tin', step: 2 },
        bank_name: { field: 'bankName', step: 2 },
        account_number: { field: 'accountNumber', step: 2 },
        account_name: { field: 'accountName', step: 2 },
        cac_certificate: { field: 'cacCertificate', step: 3 },
        tin_certificate: { field: 'tinCertificate', step: 3 },
        utility_bill: { field: 'utilityBill', step: 3 },
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGlobalError('');
        if (!validateStep(3)) return;

        setIsLoading(true);
        try {
            const submissionData = new FormData();
            submissionData.append('password', formData.password || 'Temporary@123');
            submissionData.append('business_name', formData.businessName.trim());
            submissionData.append('cac_registration_number', formData.cacNumber.trim());
            submissionData.append('business_address', formData.businessAddress.trim());
            submissionData.append('business_phone', formData.businessPhone.trim());
            submissionData.append('business_email', formData.businessEmail.trim());
            submissionData.append('tin', formData.tin.trim());
            submissionData.append('owner_full_name', formData.ownerFullName.trim());
            submissionData.append('owner_phone', formData.ownerPhone.trim());
            submissionData.append('owner_email', formData.ownerEmail.trim());
            submissionData.append('bank_name', formData.bankName.trim());
            submissionData.append('account_name', formData.accountName.trim());
            submissionData.append('account_number', formData.accountNumber.trim());

            if (formData.cacCertificate) submissionData.append('cac_certificate', formData.cacCertificate);
            if (formData.tinCertificate) submissionData.append('tin_certificate', formData.tinCertificate);
            if (formData.utilityBill) submissionData.append('utility_bill', formData.utilityBill);

            await authService.register(submissionData, formData.userType);
            navigate('/pending-approval');
        } catch (err) {
            console.error('Onboarding error:', err);
            const detail = err.response?.data?.detail;

            if (Array.isArray(detail)) {
                const mappedErrors = {};
                const mappedTouched = {};
                let firstErrorStep = null;
                const unmapped = [];

                detail.forEach((d) => {
                    const key = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : null;
                    const match = key && API_FIELD_MAP[key];
                    if (match) {
                        mappedErrors[match.field] = d.msg || 'Invalid value';
                        mappedTouched[match.field] = true;
                        if (!firstErrorStep || match.step < firstErrorStep) {
                            firstErrorStep = match.step;
                        }
                    } else if (d.msg) {
                        unmapped.push(d.msg);
                    }
                });

                if (Object.keys(mappedErrors).length > 0) {
                    setFieldErrors((prev) => ({ ...prev, ...mappedErrors }));
                    setTouchedFields((prev) => ({ ...prev, ...mappedTouched }));
                    if (firstErrorStep) setCurrentStep(firstErrorStep);
                }
                if (unmapped.length > 0) {
                    setGlobalError(unmapped.join(', '));
                }
            } else {
                const msg =
                    typeof detail === 'string'
                        ? detail
                        : err.response?.data?.message || 'Registration failed. Please check your details.';
                setGlobalError(msg);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setIsLoading(false);
        }
    };

    const getInputClass = (fieldName, extra = '') => {
        const hasError = touchedFields[fieldName] && fieldErrors[fieldName];
        return `w-full h-11 px-3.5 bg-white border rounded-xl text-sm text-slate-950 placeholder:text-slate-400 outline-none transition-colors ${
            hasError ? 'border-red-400' : 'border-slate-200 focus:border-[#24B36B]'
        } ${extra}`;
    };

    return (
        <div
            className="relative min-h-screen w-full bg-white text-slate-950 flex flex-col overflow-hidden antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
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
                <Link to="/login" className="text-xs font-semibold text-slate-500 hover:text-[#1D955A] transition-colors">
                    Sign in
                </Link>
            </header>

            <main className="relative z-10 flex-1 flex items-center justify-center px-6 pb-16">
                <div className="w-full max-w-[540px]">
                    {/* Clean Step Indicator */}
                    <div className="flex items-center justify-between gap-2 mb-6">
                        {STEPS.map((step, idx) => {
                            const isCompleted = currentStep > step.number;
                            const isCurrent = currentStep === step.number;
                            return (
                                <React.Fragment key={step.number}>
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold transition-colors ${
                                                isCompleted
                                                    ? 'bg-[#24B36B] text-white'
                                                    : isCurrent
                                                    ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]'
                                                    : 'bg-slate-100 text-slate-400'
                                            }`}
                                        >
                                            {isCompleted ? <Check size={12} /> : step.number}
                                        </div>
                                        <span
                                            className={`text-xs ${
                                                isCurrent
                                                    ? 'font-semibold text-slate-950'
                                                    : isCompleted
                                                    ? 'font-medium text-slate-700'
                                                    : 'text-slate-400'
                                            }`}
                                        >
                                            {step.title}
                                        </span>
                                    </div>
                                    {idx < STEPS.length - 1 && (
                                        <div
                                            className={`flex-1 h-[2px] rounded-full ${
                                                isCompleted ? 'bg-[#24B36B]' : 'bg-slate-200/80'
                                            }`}
                                        />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-between gap-3 mb-5">
                        <h1 className="text-[30px] sm:text-[32px] font-normal tracking-[-0.015em] text-slate-950">
                            {currentStep === 1 && 'Business details'}
                            {currentStep === 2 && 'Owner & bank details'}
                            {currentStep === 3 && 'Verification documents'}
                        </h1>
                        <span className="text-xs font-medium text-[#1D955A] bg-[#F4FBF7] border border-[#24B36B]/25 px-2.5 py-1 rounded-full capitalize shrink-0">
                            {formData.userType}
                        </span>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="rounded-2xl bg-[#F4FBF7] border border-[#24B36B]/20 p-6 sm:p-7 space-y-4"
                    >
                        {globalError && (
                            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                                <AlertCircle size={14} className="shrink-0" />
                                <span>{globalError}</span>
                            </div>
                        )}

                        {currentStep === 1 && (
                            <>
                                <Field label="Business name" error={touchedFields.businessName && fieldErrors.businessName}>
                                    <input
                                        type="text"
                                        name="businessName"
                                        value={formData.businessName}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        placeholder="Adebayo Wholesale Ltd"
                                        className={getInputClass('businessName')}
                                    />
                                </Field>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <Field label="CAC number" error={touchedFields.cacNumber && fieldErrors.cacNumber}>
                                        <input
                                            type="text"
                                            name="cacNumber"
                                            value={formData.cacNumber}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            placeholder="RC-1234567"
                                            className={getInputClass('cacNumber', 'font-mono')}
                                        />
                                    </Field>

                                    <Field label="Business phone" error={touchedFields.businessPhone && fieldErrors.businessPhone}>
                                        <input
                                            type="tel"
                                            name="businessPhone"
                                            value={formData.businessPhone}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            placeholder="08012345678"
                                            className={getInputClass('businessPhone')}
                                        />
                                    </Field>
                                </div>

                                <Field label="Business email" error={touchedFields.businessEmail && fieldErrors.businessEmail}>
                                    <input
                                        type="email"
                                        name="businessEmail"
                                        value={formData.businessEmail}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        placeholder="orders@company.com"
                                        className={getInputClass('businessEmail')}
                                    />
                                </Field>

                                <Field label="Business address" error={touchedFields.businessAddress && fieldErrors.businessAddress}>
                                    <input
                                        type="text"
                                        name="businessAddress"
                                        value={formData.businessAddress}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        placeholder="Street, city, state"
                                        className={getInputClass('businessAddress')}
                                    />
                                </Field>
                            </>
                        )}

                        {currentStep === 2 && (
                            <>
                                <Field label="Owner full name" error={touchedFields.ownerFullName && fieldErrors.ownerFullName}>
                                    <input
                                        type="text"
                                        name="ownerFullName"
                                        value={formData.ownerFullName}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        placeholder="Michael Chukwuemeka"
                                        className={getInputClass('ownerFullName')}
                                    />
                                </Field>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <Field label="Owner phone" error={touchedFields.ownerPhone && fieldErrors.ownerPhone}>
                                        <input
                                            type="tel"
                                            name="ownerPhone"
                                            value={formData.ownerPhone}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            placeholder="08023456789"
                                            className={getInputClass('ownerPhone')}
                                        />
                                    </Field>

                                    <Field label="Owner email" error={touchedFields.ownerEmail && fieldErrors.ownerEmail}>
                                        <input
                                            type="email"
                                            name="ownerEmail"
                                            value={formData.ownerEmail}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            placeholder="owner@company.com"
                                            className={getInputClass('ownerEmail')}
                                        />
                                    </Field>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#24B36B]/15">
                                    <Field label="TIN" error={touchedFields.tin && fieldErrors.tin}>
                                        <input
                                            type="text"
                                            name="tin"
                                            value={formData.tin}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            placeholder="22839401-0001"
                                            className={getInputClass('tin', 'font-mono')}
                                        />
                                    </Field>

                                    <Field label="Bank" error={touchedFields.bankName && fieldErrors.bankName}>
                                        <select
                                            name="bankName"
                                            value={formData.bankName}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            className={getInputClass('bankName')}
                                        >
                                            <option value="">Select bank</option>
                                            {bankOptions.map((b) => (
                                                <option key={b} value={b}>
                                                    {b}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <Field label="Account number" error={touchedFields.accountNumber && fieldErrors.accountNumber}>
                                        <input
                                            type="text"
                                            name="accountNumber"
                                            maxLength={10}
                                            value={formData.accountNumber}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            placeholder="0123456789"
                                            className={getInputClass('accountNumber', 'font-mono')}
                                        />
                                    </Field>

                                    <Field label="Account name" error={touchedFields.accountName && fieldErrors.accountName}>
                                        <input
                                            type="text"
                                            name="accountName"
                                            value={formData.accountName}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            placeholder="Account holder name"
                                            className={getInputClass('accountName')}
                                        />
                                    </Field>
                                </div>
                            </>
                        )}

                        {currentStep === 3 && (
                            <div className="space-y-3">
                                <DocUploadRow
                                    label="CAC Certificate"
                                    hint="PDF, PNG, or JPG (max 10MB)"
                                    file={formData.cacCertificate}
                                    error={fieldErrors.cacCertificate}
                                    onSelect={(file) => handleFileChange('cacCertificate', file)}
                                    onRemove={() => setFormData((prev) => ({ ...prev, cacCertificate: null }))}
                                />
                                <DocUploadRow
                                    label="TIN Certificate"
                                    hint="PDF, PNG, or JPG (max 10MB)"
                                    file={formData.tinCertificate}
                                    error={fieldErrors.tinCertificate}
                                    onSelect={(file) => handleFileChange('tinCertificate', file)}
                                    onRemove={() => setFormData((prev) => ({ ...prev, tinCertificate: null }))}
                                />
                                <DocUploadRow
                                    label="Utility Bill"
                                    hint="Recent bill or lease (max 10MB)"
                                    file={formData.utilityBill}
                                    error={fieldErrors.utilityBill}
                                    onSelect={(file) => handleFileChange('utilityBill', file)}
                                    onRemove={() => setFormData((prev) => ({ ...prev, utilityBill: null }))}
                                />
                            </div>
                        )}

                        {/* Step Navigation */}
                        <div className="pt-2 flex items-center justify-between gap-3">
                            {currentStep > 1 ? (
                                <button
                                    type="button"
                                    onClick={handlePrevious}
                                    className="h-11 px-4 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-950 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                    <ArrowLeft size={14} />
                                    <span>Back</span>
                                </button>
                            ) : (
                                <div />
                            )}

                            {currentStep < STEPS.length ? (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="h-11 px-6 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                    <span>Continue</span>
                                    <ArrowRight size={15} />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="h-11 px-6 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                                >
                                    <span>{isLoading ? 'Submitting…' : 'Submit application'}</span>
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default OnboardingPage;
