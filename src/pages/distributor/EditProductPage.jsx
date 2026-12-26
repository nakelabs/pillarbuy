import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ImagePlus, AlertCircle, X } from 'lucide-react';
import DistributorNavbar from '@/components/distributor/DistributorNavbar';
import distributorService from '@/services/distributor.service';
import productService from '@/services/product.service';
import authService from '@/services/auth.service';

const inputClass =
    'w-full h-10 px-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors';

const EditProductPage = () => {
    const { productId } = useParams();
    const navigate = useNavigate();

    const user = authService.getCurrentUser();
    const distributorId = user?.id;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const imageInputRef = useRef(null);

    const [form, setForm] = useState({
        name: '',
        description: '',
        category: '',
        sku: '',
        price_per_case: '',
        stock_quantity: '',
        image_url: '',
        is_available: true,
    });

    const fetchProduct = useCallback(async () => {
        if (!distributorId || !productId) {
            setError('Missing product or user information.');
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            setError(null);
            let product;
            try {
                const products = await distributorService.getDistributorProducts(distributorId);
                const list = Array.isArray(products) ? products : products.products || products.data || [];
                product = list.find((p) => String(p.id || p.product_id) === String(productId));
            } catch {
                // fallback below
            }

            if (!product) {
                const data = await productService.getById(productId);
                product = data.product || data;
            }

            if (!product) {
                setError('Product not found.');
                return;
            }

            setForm({
                name: product.name || product.product_name || '',
                description: product.description || '',
                category: product.category || '',
                sku: product.sku || '',
                price_per_case: product.price_per_case || '',
                stock_quantity: product.stock_quantity ?? '',
                image_url: product.image_url || '',
                is_available: product.is_available !== undefined ? product.is_available : true,
            });
        } catch (err) {
            console.error('Failed to load product:', err);
            setError(err.response?.data?.detail || 'Failed to load product.');
        } finally {
            setLoading(false);
        }
    }, [distributorId, productId]);

    useEffect(() => {
        fetchProduct();
    }, [fetchProduct]);

    const handleImageFile = (file) => {
        if (!file || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            setForm((prev) => ({ ...prev, image_url: e.target.result }));
        };
        reader.readAsDataURL(file);
    };

    const handleImageDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleImageFile(e.dataTransfer.files[0]);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        if (!form.name.trim()) {
            setError('Product name is required.');
            return;
        }
        if (!form.price_per_case || Number(form.price_per_case) <= 0) {
            setError('Price per case must be greater than 0.');
            return;
        }

        try {
            setSaving(true);
            const payload = {
                name: form.name.trim(),
                description: form.description.trim(),
                category: form.category.trim(),
                sku: form.sku.trim(),
                price_per_case: Number(form.price_per_case),
                stock_quantity: Number(form.stock_quantity) || 0,
                image_url: form.image_url.trim(),
                is_available: form.is_available,
            };

            Object.keys(payload).forEach((key) => {
                if (payload[key] === '' || payload[key] === undefined) delete payload[key];
            });

            await distributorService.updateDistributorProduct(distributorId, productId, payload);
            setSuccess(true);
            setTimeout(() => navigate('/inventory'), 1000);
        } catch (err) {
            console.error('Failed to update product:', err);
            setError(err.response?.data?.detail || 'Failed to update product.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <DistributorNavbar />

            <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Link
                    to="/inventory"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D955A] mb-6 transition-colors"
                >
                    <ArrowLeft size={14} />
                    <span>Back to inventory</span>
                </Link>

                <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950 mb-6">
                    Edit product
                </h1>

                {loading ? (
                    <div className="py-20 text-center">
                        <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs text-slate-400">Loading product…</p>
                    </div>
                ) : (
                    <>
                        {error && (
                            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                                <AlertCircle size={14} className="shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        {success && (
                            <div className="mb-5 p-3.5 rounded-xl bg-[#F4FBF7] border border-[#24B36B]/30 text-xs text-[#1D955A] flex items-center gap-2">
                                <CheckCircle2 size={14} className="shrink-0" />
                                <span>Product updated. Redirecting…</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200/80 bg-white p-6 space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Product name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        className={inputClass}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Category</label>
                                    <input
                                        type="text"
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">SKU</label>
                                    <input
                                        type="text"
                                        name="sku"
                                        value={form.sku}
                                        onChange={handleChange}
                                        className={`${inputClass} font-mono`}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Price per case (₦)</label>
                                    <input
                                        type="number"
                                        name="price_per_case"
                                        min="0"
                                        step="any"
                                        value={form.price_per_case}
                                        onChange={handleChange}
                                        className={inputClass}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Stock quantity</label>
                                    <input
                                        type="number"
                                        name="stock_quantity"
                                        min="0"
                                        value={form.stock_quantity}
                                        onChange={handleChange}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">Description</label>
                                    <textarea
                                        name="description"
                                        rows={3}
                                        value={form.description}
                                        onChange={handleChange}
                                        className="w-full p-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors resize-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">Product image</label>
                                {form.image_url ? (
                                    <div className="relative w-32 h-32 rounded-xl border border-slate-200 bg-slate-50 p-2 flex items-center justify-center">
                                        <img src={form.image_url} alt="Preview" className="max-h-full max-w-full object-contain" />
                                        <button
                                            type="button"
                                            onClick={() => setForm((prev) => ({ ...prev, image_url: '' }))}
                                            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-red-600 flex items-center justify-center shadow-xs cursor-pointer"
                                            aria-label="Remove image"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                ) : (
                                    <div
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setDragOver(true);
                                        }}
                                        onDragLeave={() => setDragOver(false)}
                                        onDrop={handleImageDrop}
                                        onClick={() => imageInputRef.current?.click()}
                                        className={`border border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
                                            dragOver
                                                ? 'border-[#24B36B] bg-[#F4FBF7]'
                                                : 'border-slate-200 bg-slate-50/50 hover:border-[#24B36B]/50'
                                        }`}
                                    >
                                        <input
                                            ref={imageInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => handleImageFile(e.target.files?.[0])}
                                            className="hidden"
                                        />
                                        <ImagePlus size={20} className="mx-auto text-slate-400 mb-1.5" />
                                        <p className="text-xs font-medium text-slate-700">Click or drop an image</p>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="is_available"
                                        checked={form.is_available}
                                        onChange={handleChange}
                                        className="rounded border-slate-300 accent-[#24B36B]"
                                    />
                                    <span>Available for order</span>
                                </label>

                                <div className="flex items-center gap-2">
                                    <Link
                                        to="/inventory"
                                        className="h-9 px-4 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 inline-flex items-center"
                                    >
                                        Cancel
                                    </Link>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="h-9 px-5 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                                    >
                                        {saving ? 'Saving…' : 'Save changes'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </>
                )}
            </main>
        </div>
    );
};

export default EditProductPage;
