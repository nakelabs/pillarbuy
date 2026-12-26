import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Lock, Package, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import CheckoutStepper from '@/components/wholesaler/CheckoutStepper';
import GlassVectorCard from '@/components/wallet/GlassVectorCard';
import orderService from '@/services/order.service';

const ReviewPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { cartItems, getCartTotal, isCartLoading } = useCart();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    const deliveryDetails = location.state?.deliveryDetails;

    useEffect(() => {
        if (!deliveryDetails && cartItems.length > 0) {
            navigate('/checkout/shipping');
        }
    }, [deliveryDetails, cartItems, navigate]);

    useEffect(() => {
        if (!isCartLoading && cartItems.length === 0 && !isSubmitting) {
            navigate('/cart');
        }
    }, [cartItems.length, isCartLoading, isSubmitting, navigate]);

    if (!deliveryDetails) return null;

    const subtotal = getCartTotal();
    const shipping = deliveryDetails.shippingFee || 0;
    const vat = subtotal * 0.075;
    const total = subtotal + shipping + vat;

    const formatPrice = (price) =>
        `₦${Number(price || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const handleConfirmOrder = async () => {
        try {
            setIsSubmitting(true);
            setSubmitError(null);

            const isDelivery = deliveryDetails.selectedShipping === 'delivery';
            const fullAddress = deliveryDetails.address
                ? `${deliveryDetails.address}${deliveryDetails.city ? `, ${deliveryDetails.city}` : ''}`
                : '';

            const payload = {
                notes: deliveryDetails.instructions || '',
                delivery_address: isDelivery ? fullAddress : '',
                is_delivery: isDelivery,
                contact_name: deliveryDetails.name || '',
                contact_phone_no: deliveryDetails.phone || '',
            };

            const response = await orderService.create(payload);
            navigate('/checkout/payment', { state: { orderId: response.id || response.order_id } });
        } catch (error) {
            console.error('Failed to create order:', error);
            setSubmitError('An error occurred while creating your order. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isCartLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <WholesalerNavbar />
            <CheckoutStepper currentStep={3} />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950 mb-6">
                    Review order
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-8 space-y-5">
                        {submitError && (
                            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs">
                                {submitError}
                            </div>
                        )}

                        {/* Delivery Summary */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                            <div className="flex items-center justify-between mb-3.5">
                                <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    Delivery details
                                </h2>
                                <Link to="/checkout/shipping" className="text-xs font-medium text-[#1D955A] hover:underline">
                                    Edit
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div>
                                    <span className="text-slate-400 block mb-0.5">Destination</span>
                                    <p className="font-medium text-slate-950">
                                        {deliveryDetails.address}
                                        {deliveryDetails.city ? ` — ${deliveryDetails.city}` : ''}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-slate-400 block mb-0.5">Recipient</span>
                                    <p className="font-medium text-slate-950">
                                        {deliveryDetails.name} · {deliveryDetails.phone}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-slate-400 block mb-0.5">Fulfillment</span>
                                    <p className="font-medium text-slate-950">{deliveryDetails.method}</p>
                                </div>
                                {deliveryDetails.instructions && (
                                    <div>
                                        <span className="text-slate-400 block mb-0.5">Notes</span>
                                        <p className="text-slate-600">{deliveryDetails.instructions}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Items */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                                <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    Items ({cartItems.length})
                                </h2>
                                <Link to="/cart" className="text-xs font-medium text-[#1D955A] hover:underline">
                                    Edit cart
                                </Link>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {cartItems.map((item) => {
                                    const unitPrice = item.price_per_case || item.price || item.unitPrice || 0;
                                    const itemTotal = unitPrice * item.quantity;
                                    return (
                                        <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 p-1.5 shrink-0 flex items-center justify-center">
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                                                    ) : (
                                                        <Package size={16} className="text-slate-300" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-slate-950 truncate">{item.name}</p>
                                                    <p className="text-xs text-slate-400">
                                                        {item.quantity} × {formatPrice(unitPrice)}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="text-sm font-semibold text-slate-950 tabular-nums shrink-0">
                                                {formatPrice(itemTotal)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <Link
                            to="/checkout/shipping"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D955A] transition-colors"
                        >
                            <ArrowLeft size={14} />
                            <span>Back to shipping</span>
                        </Link>
                    </div>

                    {/* 3D Vector Glass Summary Sidebar */}
                    <div className="lg:col-span-4 lg:sticky lg:top-24">
                        <GlassVectorCard>
                            <h2 className="text-sm font-semibold text-slate-950 mb-4">Order summary</h2>

                            <div className="space-y-2.5 text-xs pb-4 border-b border-slate-200/70">
                                <div className="flex justify-between text-slate-500">
                                    <span>Subtotal</span>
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
                                <span className="text-xs font-medium text-slate-600">Total due</span>
                                <span className="text-xl font-semibold text-slate-950 tracking-tight tabular-nums">
                                    {formatPrice(total)}
                                </span>
                            </div>

                            <div className="mb-4 p-3 rounded-xl bg-white/80 border border-[#24B36B]/20 flex items-center gap-2 text-[11px] text-[#1D955A]">
                                <ShieldCheck size={15} className="shrink-0" />
                                <span>Held in escrow until delivery is confirmed.</span>
                            </div>

                            <button
                                onClick={handleConfirmOrder}
                                disabled={isSubmitting}
                                className="w-full h-10 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                                {isSubmitting ? (
                                    <span>Creating order…</span>
                                ) : (
                                    <>
                                        <Lock size={13} />
                                        <span>Confirm &amp; pay</span>
                                    </>
                                )}
                            </button>
                        </GlassVectorCard>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ReviewPage;
