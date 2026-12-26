import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Truck, Warehouse } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import CheckoutStepper from '@/components/wholesaler/CheckoutStepper';
import GlassVectorCard from '@/components/wallet/GlassVectorCard';
import profileService from '@/services/profile.service';

const inputClass =
    'w-full h-10 px-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors';

const ShippingPage = () => {
    const navigate = useNavigate();
    const { cartItems, getCartTotal, isCartLoading } = useCart();
    const [selectedAddress, setSelectedAddress] = useState('business');
    const [selectedShipping, setSelectedShipping] = useState('delivery');

    const [businessAddress, setBusinessAddress] = useState('');
    const [profileLoading, setProfileLoading] = useState(true);

    const [customAddress, setCustomAddress] = useState({
        street: '',
        city: '',
        state: '',
    });

    const [contactInfo, setContactInfo] = useState({
        name: '',
        phone: '',
        instructions: '',
    });

    useEffect(() => {
        profileService
            .getWholesalerProfile()
            .then((data) => {
                const profile = data.wholesaler_profile || {};
                setBusinessAddress(profile.business_address || data.address || '');
                setContactInfo((prev) => ({
                    ...prev,
                    name: prev.name || data.full_name || '',
                    phone: prev.phone || data.phone || profile.business_phone || '',
                }));
            })
            .catch(() => {})
            .finally(() => setProfileLoading(false));
    }, []);

    const shippingMethods = [
        {
            id: 'delivery',
            name: 'Direct delivery',
            subtitle: 'Dispatched to your address',
            Icon: Truck,
        },
        {
            id: 'pickup',
            name: 'Warehouse pickup',
            subtitle: 'Collect from distribution hub',
            Icon: Warehouse,
        },
    ];

    const subtotal = getCartTotal();
    const vat = subtotal * 0.075;
    const shippingFee = 0;
    const total = subtotal + vat + shippingFee;

    const formatPrice = (price) =>
        `₦${Number(price || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const handleProceed = (e) => {
        e.preventDefault();
        const deliveryDetails = {
            address: selectedAddress === 'business' ? 'Business Address' : customAddress.street || 'Custom Address',
            city:
                selectedAddress === 'business'
                    ? businessAddress
                    : [customAddress.city, customAddress.state].filter(Boolean).join(', '),
            phone: contactInfo.phone,
            name: contactInfo.name,
            instructions: contactInfo.instructions,
            method: selectedShipping === 'pickup' ? 'Warehouse Pickup' : 'Direct Delivery',
            methodDuration: selectedShipping === 'pickup' ? 'Pick up from warehouse' : 'Delivered to your address',
            shippingFee,
            selectedShipping,
        };
        navigate('/checkout/review', { state: { deliveryDetails } });
    };

    useEffect(() => {
        if (!isCartLoading && cartItems.length === 0) {
            navigate('/cart');
        }
    }, [cartItems.length, isCartLoading, navigate]);

    if (isCartLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin" />
            </div>
        );
    }

    if (cartItems.length === 0) return null;

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <WholesalerNavbar />
            <CheckoutStepper currentStep={2} />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950 mb-6">
                    Shipping
                </h1>

                <form onSubmit={handleProceed} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-8 space-y-5">
                        {/* Fulfillment Method */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3.5">
                                Fulfillment method
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {shippingMethods.map((method) => {
                                    const isSelected = selectedShipping === method.id;
                                    const MethodIcon = method.Icon;
                                    return (
                                        <button
                                            key={method.id}
                                            type="button"
                                            onClick={() => setSelectedShipping(method.id)}
                                            className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                                                isSelected
                                                    ? 'border-[#24B36B] bg-[#F4FBF7]/70'
                                                    : 'border-slate-200 hover:border-slate-300 bg-white'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between mb-1.5">
                                                <div className="flex items-center gap-2">
                                                    <MethodIcon size={16} className={isSelected ? 'text-[#1D955A]' : 'text-slate-500'} />
                                                    <span className="text-xs font-semibold text-slate-950">{method.name}</span>
                                                </div>
                                                <span className="text-[11px] font-medium text-[#1D955A]">Free</span>
                                            </div>
                                            <p className="text-xs text-slate-500">{method.subtitle}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Delivery Address */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3.5">
                                Delivery address
                            </h2>
                            <div className="space-y-3">
                                <div
                                    onClick={() => setSelectedAddress('business')}
                                    className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                                        selectedAddress === 'business'
                                            ? 'border-[#24B36B] bg-[#F4FBF7]/70'
                                            : 'border-slate-200 hover:border-slate-300 bg-white'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-slate-950">Registered business address</span>
                                        <span
                                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                                selectedAddress === 'business' ? 'border-[#24B36B]' : 'border-slate-300'
                                            }`}
                                        >
                                            {selectedAddress === 'business' && (
                                                <span className="w-2 h-2 rounded-full bg-[#24B36B]" />
                                            )}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {profileLoading ? 'Loading address…' : businessAddress || 'No saved address on profile.'}
                                    </p>
                                </div>

                                <div
                                    onClick={() => setSelectedAddress('custom')}
                                    className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                                        selectedAddress === 'custom'
                                            ? 'border-[#24B36B] bg-[#F4FBF7]/70'
                                            : 'border-slate-200 hover:border-slate-300 bg-white'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-slate-950">Another address</span>
                                        <span
                                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                                selectedAddress === 'custom' ? 'border-[#24B36B]' : 'border-slate-300'
                                            }`}
                                        >
                                            {selectedAddress === 'custom' && (
                                                <span className="w-2 h-2 rounded-full bg-[#24B36B]" />
                                            )}
                                        </span>
                                    </div>

                                    {selectedAddress === 'custom' && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-200/80">
                                            <div className="sm:col-span-2">
                                                <input
                                                    type="text"
                                                    required={selectedAddress === 'custom'}
                                                    placeholder="Street address or warehouse plot"
                                                    value={customAddress.street}
                                                    onChange={(e) => setCustomAddress({ ...customAddress, street: e.target.value })}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <input
                                                type="text"
                                                required={selectedAddress === 'custom'}
                                                placeholder="City / Area"
                                                value={customAddress.city}
                                                onChange={(e) => setCustomAddress({ ...customAddress, city: e.target.value })}
                                                className={inputClass}
                                            />
                                            <input
                                                type="text"
                                                required={selectedAddress === 'custom'}
                                                placeholder="State (e.g. Lagos)"
                                                value={customAddress.state}
                                                onChange={(e) => setCustomAddress({ ...customAddress, state: e.target.value })}
                                                className={inputClass}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Receiving Contact */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3.5">
                                Receiving contact
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    required
                                    placeholder="Recipient full name"
                                    value={contactInfo.name}
                                    onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                                    className={inputClass}
                                />
                                <input
                                    type="tel"
                                    required
                                    placeholder="Phone number"
                                    value={contactInfo.phone}
                                    onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                                    className={inputClass}
                                />
                                <div className="sm:col-span-2">
                                    <input
                                        type="text"
                                        placeholder="Delivery notes (optional)"
                                        value={contactInfo.instructions}
                                        onChange={(e) => setContactInfo({ ...contactInfo, instructions: e.target.value })}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>

                        <Link
                            to="/cart"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D955A] transition-colors"
                        >
                            <ArrowLeft size={14} />
                            <span>Back to cart</span>
                        </Link>
                    </div>

                    {/* 3D Vector Glass Summary Sidebar */}
                    <div className="lg:col-span-4 lg:sticky lg:top-24">
                        <GlassVectorCard>
                            <h2 className="text-sm font-semibold text-slate-950 mb-4">Order summary</h2>
                            <div className="space-y-2.5 text-xs pb-4 border-b border-slate-200/70">
                                <div className="flex justify-between text-slate-500">
                                    <span>Items ({cartItems.length})</span>
                                    <span className="font-medium text-slate-950">{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-slate-500">
                                    <span>Fulfillment</span>
                                    <span className="font-medium text-[#1D955A]">Free</span>
                                </div>
                                <div className="flex justify-between text-slate-500">
                                    <span>VAT (7.5%)</span>
                                    <span className="font-medium text-slate-950">{formatPrice(vat)}</span>
                                </div>
                            </div>

                            <div className="py-4 flex items-baseline justify-between">
                                <span className="text-xs font-medium text-slate-600">Total</span>
                                <span className="text-xl font-semibold text-slate-950 tracking-tight tabular-nums">
                                    {formatPrice(total)}
                                </span>
                            </div>

                            <button
                                type="submit"
                                className="w-full h-10 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                <span>Continue to review</span>
                                <ArrowRight size={14} />
                            </button>
                        </GlassVectorCard>
                    </div>
                </form>
            </main>
        </div>
    );
};

export default ShippingPage;
