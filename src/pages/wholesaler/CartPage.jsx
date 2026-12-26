import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus, Package, ShoppingCart, Trash2, X, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import CheckoutStepper from '@/components/wholesaler/CheckoutStepper';
import GlassVectorCard from '@/components/wallet/GlassVectorCard';

const CartPage = () => {
    const { cartItems, updateQuantity, removeFromCart, clearCart, getCartTotal } = useCart();
    const [couponCode, setCouponCode] = useState('');
    const [couponApplied, setCouponApplied] = useState(false);

    const formatPrice = (price) =>
        `₦${Number(price || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const subtotal = getCartTotal();
    const vat = subtotal * 0.075;
    const total = subtotal + vat;

    const handleApplyCoupon = (e) => {
        e.preventDefault();
        if (couponCode.trim()) setCouponApplied(true);
    };

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <WholesalerNavbar />
            <CheckoutStepper currentStep={1} />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="flex items-baseline gap-2.5">
                        <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                            Cart
                        </h1>
                        <span className="text-xs font-medium text-slate-400">
                            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                        </span>
                    </div>

                    {cartItems.length > 0 && (
                        <button
                            onClick={clearCart}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                            <Trash2 size={14} />
                            <span>Clear cart</span>
                        </button>
                    )}
                </div>

                {cartItems.length === 0 ? (
                    <div className="py-20 px-4 text-center rounded-2xl border border-slate-200/80 bg-[#F4FBF7]/50 max-w-md mx-auto mt-6">
                        <div className="w-12 h-12 bg-white border border-[#24B36B]/20 rounded-xl flex items-center justify-center mx-auto mb-3 text-[#1D955A]">
                            <ShoppingCart size={20} />
                        </div>
                        <h3 className="text-sm font-semibold text-slate-950 mb-1">Your cart is empty</h3>
                        <p className="text-slate-500 text-xs mb-5 max-w-xs mx-auto">
                            Browse the catalog to add wholesale products to your order.
                        </p>
                        <Link
                            to="/dashboard"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold rounded-xl transition-colors"
                        >
                            Browse catalog
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Clean Items List */}
                        <div className="lg:col-span-8 space-y-4">
                            <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                                {cartItems.map((item) => {
                                    const unitPrice = item.price_per_case || item.price || item.unitPrice || 0;
                                    const itemTotal = unitPrice * item.quantity;
                                    return (
                                        <div
                                            key={item.id}
                                            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                                        >
                                            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                                <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 p-1.5 shrink-0 flex items-center justify-center">
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                                                    ) : (
                                                        <Package size={20} className="text-slate-300" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="text-sm font-medium text-slate-950 truncate">{item.name}</h4>
                                                    <p className="text-xs text-slate-400 mt-0.5">{formatPrice(unitPrice)} / case</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                                                <div className="flex items-center bg-slate-50 border border-slate-200/90 rounded-xl p-0.5">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                                        className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-950 hover:bg-white rounded-lg transition-colors cursor-pointer"
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <Minus size={13} />
                                                    </button>
                                                    <span className="w-8 text-center text-xs font-semibold text-slate-950">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-950 hover:bg-white rounded-lg transition-colors cursor-pointer"
                                                        aria-label="Increase quantity"
                                                    >
                                                        <Plus size={13} />
                                                    </button>
                                                </div>

                                                <span className="text-sm font-semibold text-slate-950 tabular-nums min-w-[96px] text-right">
                                                    {formatPrice(itemTotal)}
                                                </span>

                                                <button
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="w-7 h-7 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                                                    title="Remove item"
                                                    aria-label="Remove item"
                                                >
                                                    <X size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <Link
                                to="/dashboard"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D955A] transition-colors"
                            >
                                <ArrowLeft size={14} />
                                <span>Continue shopping</span>
                            </Link>
                        </div>

                        {/* 3D Vector Glass Order Summary */}
                        <div className="lg:col-span-4 lg:sticky lg:top-24">
                            <GlassVectorCard>
                                <h2 className="text-sm font-semibold text-slate-950 mb-4">Order summary</h2>

                                <div className="space-y-2.5 text-xs pb-4 border-b border-slate-200/70">
                                    <div className="flex justify-between text-slate-500">
                                        <span>Subtotal</span>
                                        <span className="font-medium text-slate-950">{formatPrice(subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500">
                                        <span>Shipping</span>
                                        <span>Next step</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500">
                                        <span>VAT (7.5%)</span>
                                        <span className="font-medium text-slate-950">{formatPrice(vat)}</span>
                                    </div>
                                </div>

                                <div className="py-4 border-b border-slate-200/70 flex items-baseline justify-between">
                                    <span className="text-xs font-medium text-slate-600">Estimated total</span>
                                    <span className="text-xl font-semibold text-slate-950 tracking-tight tabular-nums">
                                        {formatPrice(total)}
                                    </span>
                                </div>

                                <form onSubmit={handleApplyCoupon} className="py-4 border-b border-slate-200/70">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Promo code"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value)}
                                            className="flex-1 h-9 px-3 bg-white/90 border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:border-[#24B36B] outline-none"
                                        />
                                        <button
                                            type="submit"
                                            className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#24B36B]/40 text-xs font-medium text-slate-700 hover:text-[#1D955A] transition-colors cursor-pointer"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                    {couponApplied && (
                                        <p className="text-[11px] text-[#1D955A] font-medium mt-1.5 flex items-center gap-1">
                                            <Check size={12} />
                                            <span>Code applied for checkout</span>
                                        </p>
                                    )}
                                </form>

                                <Link
                                    to="/checkout/shipping"
                                    className="w-full mt-5 h-10 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                                >
                                    <span>Continue to shipping</span>
                                    <ArrowRight size={14} />
                                </Link>
                            </GlassVectorCard>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default CartPage;
