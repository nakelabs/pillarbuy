import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CreditCard, Lock, ShieldCheck, Wallet } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import CheckoutStepper from '@/components/wholesaler/CheckoutStepper';
import GlassVectorCard from '@/components/wallet/GlassVectorCard';
import paymentService from '@/services/payment.service';
import walletService from '@/services/wallet.service';
import orderService from '@/services/order.service';
import authService from '@/services/auth.service';

const PaymentPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const orderId = location.state?.orderId;
    const { cartItems, getCartTotal, clearCart, isCartLoading } = useCart();
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('card');
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState(null);
    const [walletBalance, setWalletBalance] = useState(null);
    const [transportFee, setTransportFee] = useState(null);

    useEffect(() => {
        walletService
            .getBalance()
            .then((res) => setWalletBalance(res?.balance ?? res?.wallet_balance ?? res?.available_balance ?? 0))
            .catch(() => {});

        if (orderId) {
            orderService
                .calculateTransport(orderId)
                .then((res) => {
                    const fee = res?.transport_fee ?? res?.shipping_fee ?? res?.fee ?? res?.amount;
                    if (fee !== undefined && fee !== null) setTransportFee(Number(fee));
                })
                .catch(() => {});
        }
    }, [orderId]);

    const subtotal = getCartTotal();
    const shipping = transportFee !== null ? transportFee : subtotal > 150000 ? 0 : 5000;
    const vat = subtotal * 0.075;
    const total = subtotal + shipping + vat;

    const formatPrice = (price) => `₦${Math.round(price || 0).toLocaleString('en-NG')}`;

    const paymentMethods = [
        {
            id: 'card',
            name: 'Paystack Checkout',
            description: 'Card, bank transfer, or USSD via Paystack.',
            Icon: CreditCard,
            available: true,
        },
        {
            id: 'wallet',
            name: 'Pillar Trade Wallet',
            description:
                walletBalance !== null
                    ? `Pay from wallet (${formatPrice(walletBalance)} available).`
                    : 'Pay instantly from your funded wallet.',
            Icon: Wallet,
            available: Boolean(orderId),
            badge: orderId ? null : 'Requires order',
        },
    ];

    const handleProcessPayment = async () => {
        try {
            setIsProcessing(true);
            setPaymentError(null);

            if (selectedPaymentMethod === 'wallet') {
                if (!orderId) {
                    setPaymentError('Order ID missing. Please review your order first.');
                    setIsProcessing(false);
                    return;
                }
                await walletService.payOrder(orderId);
                await clearCart();
                navigate(`/orders/${orderId}`);
                return;
            }

            const user = authService.getCurrentUser();
            const token = localStorage.getItem('token');
            const emailOrToken = token || user?.email || 'user@example.com';
            const amountInKobo = Math.round(total * 100);
            const distributorId = cartItems.length > 0 && cartItems[0]._raw ? cartItems[0]._raw.distributor_id : '';

            const payload = {
                email: emailOrToken,
                amount: amountInKobo,
                subaccount: distributorId || 'string',
            };

            const response = await paymentService.initializePayment(payload);

            if (response?.authorization_url) {
                window.location.href = response.authorization_url;
            } else if (response?.data?.authorization_url) {
                window.location.href = response.data.authorization_url;
            } else if (typeof response === 'string' && response.startsWith('http')) {
                window.location.href = response;
            } else {
                setPaymentError('Unexpected payment response. Please try again.');
                setIsProcessing(false);
            }
        } catch (error) {
            console.error('Payment initialization failed:', error);
            setPaymentError(error?.response?.data?.message || 'Payment service is unavailable. Please try again.');
            setIsProcessing(false);
        }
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
            <CheckoutStepper currentStep={4} />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950 mb-6">
                    Payment
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-8 space-y-5">
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3.5">
                                Payment method
                            </h2>
                            <div className="space-y-3">
                                {paymentMethods.map((method) => {
                                    const isSelected = selectedPaymentMethod === method.id && method.available;
                                    const MethodIcon = method.Icon;
                                    return (
                                        <button
                                            key={method.id}
                                            type="button"
                                            disabled={!method.available}
                                            onClick={() => method.available && setSelectedPaymentMethod(method.id)}
                                            className={`w-full p-4 rounded-xl border text-left transition-colors flex items-center gap-3.5 ${
                                                !method.available
                                                    ? 'border-slate-200/60 bg-slate-50/60 opacity-60 cursor-not-allowed'
                                                    : isSelected
                                                    ? 'border-[#24B36B] bg-[#F4FBF7]/70 cursor-pointer'
                                                    : 'border-slate-200 hover:border-slate-300 bg-white cursor-pointer'
                                            }`}
                                        >
                                            <div
                                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                    isSelected
                                                        ? 'bg-[#24B36B] text-white'
                                                        : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                <MethodIcon size={17} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-semibold text-slate-950">{method.name}</span>
                                                    {method.badge && (
                                                        <span className="px-2 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-500 rounded-full">
                                                            {method.badge}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-500 mt-0.5">{method.description}</p>
                                            </div>
                                            <span
                                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                                    isSelected ? 'border-[#24B36B]' : 'border-slate-300'
                                                }`}
                                            >
                                                {isSelected && <span className="w-2 h-2 rounded-full bg-[#24B36B]" />}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <Link
                            to="/checkout/review"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D955A] transition-colors"
                        >
                            <ArrowLeft size={14} />
                            <span>Back to review</span>
                        </Link>
                    </div>

                    {/* 3D Vector Glass Invoice Summary */}
                    <div className="lg:col-span-4 lg:sticky lg:top-24">
                        <GlassVectorCard>
                            <h2 className="text-sm font-semibold text-slate-950 mb-4">Invoice summary</h2>

                            <div className="space-y-2.5 text-xs pb-4 border-b border-slate-200/70">
                                <div className="flex justify-between text-slate-500">
                                    <span>Subtotal ({cartItems.length} items)</span>
                                    <span className="font-medium text-slate-950">{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-slate-500">
                                    <span>Logistics</span>
                                    <span className="font-medium text-[#1D955A]">
                                        {shipping === 0 ? 'Free' : formatPrice(shipping)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-slate-500">
                                    <span>VAT (7.5%)</span>
                                    <span className="font-medium text-slate-950">{formatPrice(vat)}</span>
                                </div>
                            </div>

                            <div className="py-4 flex items-baseline justify-between">
                                <span className="text-xs font-medium text-slate-600">Total payable</span>
                                <span className="text-xl font-semibold text-slate-950 tracking-tight tabular-nums">
                                    {formatPrice(total)}
                                </span>
                            </div>

                            {paymentError && (
                                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs">
                                    {paymentError}
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={handleProcessPayment}
                                disabled={isProcessing}
                                className="w-full h-10 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                                <Lock size={13} />
                                <span>
                                    {isProcessing
                                        ? 'Processing…'
                                        : selectedPaymentMethod === 'wallet'
                                        ? `Pay ${formatPrice(total)} from wallet`
                                        : `Pay ${formatPrice(total)}`}
                                </span>
                            </button>

                            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                                <ShieldCheck size={13} className="text-[#1D955A]" />
                                <span>Escrow protected checkout</span>
                            </div>
                        </GlassVectorCard>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PaymentPage;
