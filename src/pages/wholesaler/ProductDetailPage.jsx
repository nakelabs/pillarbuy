import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Package, Plus, ShoppingCart, AlertCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import GlassVectorCard from '@/components/wallet/GlassVectorCard';
import productService from '@/services/product.service';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await productService.getById(id);
                setProduct(data);
            } catch (err) {
                console.error('Failed to fetch product:', err);
                setError(err.response?.data?.detail || 'Product not found.');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchProduct();
    }, [id]);

    const handleQuantityChange = (change) => {
        const currentQty = parseInt(quantity, 10) || 1;
        setQuantity(Math.max(1, currentQty + change));
    };

    const handleAddToCart = () => {
        const qtyToAdd = parseInt(quantity, 10) || 1;
        if (product && qtyToAdd > 0) {
            const productId = product.id || product.product_id;
            addToCart(
                {
                    ...product,
                    id: productId,
                    price: product.price_per_case || product.price || 0,
                    image: product.image_url || '',
                },
                qtyToAdd,
            );
            setAdded(true);
            setTimeout(() => setAdded(false), 1600);
        }
    };

    const formatPrice = (price) =>
        `₦${Number(price || 0).toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

    const name = product?.name || 'Untitled Product';
    const price = product?.price_per_case || product?.price || 0;
    const stock = product?.stock_quantity ?? product?.stock ?? 0;
    const isAvailable = product?.is_available !== false && stock > 0;
    const imageUrl = product?.image_url || '';
    const category = product?.category || '';
    const sku = product?.sku || '';
    const description = product?.description || product?.full_description || '';
    const brand = product?.brand || '';
    const distributorName = product?.distributor_name || product?.distributor?.name || product?.distributor || '';
    const unitVolume = product?.unit_volume || product?.specs?.unitVolume || '';
    const caseCount = product?.case_count || product?.units_per_case || product?.specs?.caseCount || '';
    const minOrder = product?.min_order_quantity || product?.min_order || product?.specs?.minOrder || '';

    const specs = [
        { label: 'Distributor', value: distributorName },
        { label: 'Brand', value: brand },
        { label: 'Category', value: category },
        { label: 'SKU', value: sku },
        { label: 'Unit volume', value: unitVolume },
        { label: 'Units per case', value: caseCount },
        { label: 'Minimum order', value: minOrder },
    ].filter((s) => Boolean(s.value));

    if (loading) {
        return (
            <div className="bg-white min-h-screen" style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}>
                <WholesalerNavbar />
                <div className="flex flex-col items-center justify-center py-32">
                    <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mb-3" />
                    <p className="text-slate-400 text-xs font-medium">Loading product…</p>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="bg-white min-h-screen" style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}>
                <WholesalerNavbar />
                <div className="flex flex-col items-center justify-center py-28 text-center px-4">
                    <div className="w-12 h-12 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mb-3">
                        <AlertCircle size={22} />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-950 mb-1">Product not found</h2>
                    <p className="text-slate-500 text-xs mb-5">{error || 'This product could not be loaded.'}</p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-4 py-2 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                        Back to catalog
                    </button>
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

            <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-8 sm:px-6 lg:px-8">
                <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D955A] mb-6 transition-colors"
                >
                    <ArrowLeft size={14} />
                    <span>Back to catalog</span>
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left: Product Image + Description */}
                    <div className="lg:col-span-6 space-y-5">
                        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-slate-50/70 border border-slate-200/80 flex items-center justify-center p-8">
                            {!isAvailable && (
                                <span className="absolute top-4 right-4 rounded-full bg-white/95 border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-500">
                                    Out of stock
                                </span>
                            )}
                            {imageUrl ? (
                                <img
                                    alt={name}
                                    className={`max-h-full max-w-full object-contain ${!isAvailable ? 'opacity-45 grayscale' : ''}`}
                                    src={imageUrl}
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center text-slate-300">
                                    <Package size={48} />
                                    <p className="mt-2 text-xs">No image available</p>
                                </div>
                            )}
                        </div>

                        {description && (
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                                <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                                    Description
                                </h2>
                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{description}</p>
                            </div>
                        )}
                    </div>

                    {/* Right: Title, 3D Vector Purchase Card & Specs */}
                    <div className="lg:col-span-6 space-y-5">
                        <div>
                            <h1 className="text-2xl sm:text-[30px] font-normal tracking-[-0.015em] text-slate-950">
                                {name}
                            </h1>
                            {(distributorName || brand || category) && (
                                <p className="text-xs text-slate-400 mt-1.5">
                                    {[distributorName, brand, category].filter(Boolean).join(' · ')}
                                </p>
                            )}
                        </div>

                        {/* 3D Vector Glass Purchase Card */}
                        <GlassVectorCard>
                            <div className="flex items-baseline justify-between gap-4 mb-4">
                                <div>
                                    <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
                                        Price per case
                                    </span>
                                    <span className="text-3xl font-semibold text-slate-950 tracking-tight tabular-nums">
                                        {formatPrice(price)}
                                    </span>
                                </div>

                                <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                                        isAvailable
                                            ? 'bg-white/90 border border-[#24B36B]/25 text-[#1D955A]'
                                            : 'bg-red-50 border border-red-200 text-red-600'
                                    }`}
                                >
                                    <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                            isAvailable ? 'bg-[#24B36B]' : 'bg-red-500'
                                        }`}
                                    />
                                    {isAvailable ? `${stock} cases in stock` : 'Out of stock'}
                                </span>
                            </div>

                            {isAvailable && (
                                <div className="pt-4 border-t border-slate-200/70 flex items-center gap-3">
                                    <div className="flex items-center bg-white/90 border border-slate-200 rounded-xl p-0.5 h-10">
                                        <button
                                            type="button"
                                            onClick={() => handleQuantityChange(-1)}
                                            className="w-8 h-full flex items-center justify-center text-slate-500 hover:text-slate-950 rounded-lg transition-colors cursor-pointer"
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <input
                                            className="w-12 h-full border-0 bg-transparent text-center text-xs font-semibold text-slate-950 outline-none"
                                            type="number"
                                            min="1"
                                            value={quantity}
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value, 10);
                                                setQuantity(isNaN(val) ? 1 : Math.max(1, val));
                                            }}
                                            aria-label="Quantity in cases"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleQuantityChange(1)}
                                            className="w-8 h-full flex items-center justify-center text-slate-500 hover:text-slate-950 rounded-lg transition-colors cursor-pointer"
                                            aria-label="Increase quantity"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleAddToCart}
                                        className={`flex-1 h-10 px-4 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                            added
                                                ? 'bg-[#1D955A] text-white'
                                                : 'bg-[#24B36B] hover:bg-[#1D955A] text-white'
                                        }`}
                                    >
                                        {added ? (
                                            <>
                                                <Check size={14} />
                                                <span>Added to cart</span>
                                            </>
                                        ) : (
                                            <>
                                                <ShoppingCart size={14} />
                                                <span>Add to cart</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </GlassVectorCard>

                        {/* Clean Specifications */}
                        {specs.length > 0 && (
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                                <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3.5">
                                    Details
                                </h2>
                                <dl className="space-y-2.5 text-xs">
                                    {specs.map((item) => (
                                        <div
                                            key={item.label}
                                            className="flex items-center justify-between gap-4 border-b border-slate-100 last:border-0 pb-2 last:pb-0"
                                        >
                                            <dt className="text-slate-500">{item.label}</dt>
                                            <dd className="font-medium text-slate-950">{item.value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ProductDetail;
