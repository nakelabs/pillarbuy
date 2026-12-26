import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, LayoutGrid, List, Package, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import DistributorNavbar from '@/components/distributor/DistributorNavbar';
import distributorService from '@/services/distributor.service';
import authService from '@/services/auth.service';

const InventoryPage = () => {
    const navigate = useNavigate();
    const user = authService.getCurrentUser();
    const distributorId = user?.id;

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [stockFilter, setStockFilter] = useState('all');
    const [sortBy, setSortBy] = useState('name-asc');
    const [viewMode, setViewMode] = useState('grid');

    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [productToDelete, setProductToDelete] = useState(null);
    const [editingStockProduct, setEditingStockProduct] = useState(null);
    const [stockInputValue, setStockInputValue] = useState('');
    const [toastMessage, setToastMessage] = useState(null);

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3000);
    };

    const fetchProducts = useCallback(
        async (isManual = false) => {
            if (!distributorId) {
                setError('User session not found. Please sign in again.');
                setLoading(false);
                return;
            }

            if (isManual) setRefreshing(true);
            else setLoading(true);
            setError(null);

            try {
                const data = await distributorService.getDistributorProducts(distributorId);
                const productList = Array.isArray(data) ? data : data.products || data.data || [];
                setProducts(productList);
            } catch (err) {
                console.error('Failed to fetch distributor products:', err);
                setError(err.response?.data?.detail || 'Failed to load catalog products.');
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [distributorId],
    );

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleConfirmDelete = async () => {
        if (!productToDelete) return;
        const productId = productToDelete.id || productToDelete.product_id;

        try {
            setActionLoadingId(productId);
            await distributorService.deleteDistributorProduct(distributorId, productId);
            setProducts((prev) => prev.filter((p) => (p.id || p.product_id) !== productId));
            showToast(`"${productToDelete.name}" removed`);
            setProductToDelete(null);
        } catch (err) {
            console.error('Failed to delete product:', err);
            showToast(err.response?.data?.detail || 'Failed to delete product');
        } finally {
            setActionLoadingId(null);
        }
    };

    const handleQuickStockSave = async (e) => {
        e.preventDefault();
        if (!editingStockProduct) return;
        const productId = editingStockProduct.id || editingStockProduct.product_id;
        const newStockNum = parseInt(stockInputValue, 10);

        if (isNaN(newStockNum) || newStockNum < 0) return;

        try {
            setActionLoadingId(productId);
            await distributorService.updateDistributorProduct(distributorId, productId, {
                stock_quantity: newStockNum,
            });

            setProducts((prev) =>
                prev.map((p) =>
                    (p.id || p.product_id) === productId ? { ...p, stock_quantity: newStockNum, stock: newStockNum } : p,
                ),
            );

            showToast(`Stock updated to ${newStockNum} units`);
            setEditingStockProduct(null);
        } catch (err) {
            console.error('Failed to update stock:', err);
            showToast(err.response?.data?.detail || 'Failed to update stock');
        } finally {
            setActionLoadingId(null);
        }
    };

    const categories = useMemo(
        () => [...new Set(products.map((p) => p.category).filter(Boolean))],
        [products],
    );

    const kpis = useMemo(() => {
        let totalUnits = 0;
        let lowStockCount = 0;
        let totalCatalogValue = 0;

        products.forEach((p) => {
            const stock = Number(p.stock_quantity ?? p.stock ?? p.quantity ?? 0);
            const price = Number(p.price_per_case || p.price || p.unit_price || 0);
            totalUnits += stock;
            totalCatalogValue += stock * price;
            if (stock > 0 && stock <= 20) lowStockCount++;
        });

        return {
            totalProducts: products.length,
            totalUnits,
            lowStockCount,
            totalCatalogValue,
        };
    }, [products]);

    const filteredProducts = useMemo(() => {
        return products
            .filter((product) => {
                const name = (product.name || product.product_name || '').toLowerCase();
                const sku = (product.sku || '').toLowerCase();
                const cat = (product.category || '').toLowerCase();
                const stock = Number(product.stock_quantity ?? product.stock ?? product.quantity ?? 0);
                const q = searchQuery.trim().toLowerCase();

                const matchesSearch = !q || name.includes(q) || sku.includes(q) || cat.includes(q);
                const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;

                let matchesStock = true;
                if (stockFilter === 'low') matchesStock = stock > 0 && stock <= 20;
                else if (stockFilter === 'out') matchesStock = stock === 0;
                else if (stockFilter === 'in') matchesStock = stock > 20;

                return matchesSearch && matchesCategory && matchesStock;
            })
            .sort((a, b) => {
                const nameA = (a.name || a.product_name || '').toLowerCase();
                const nameB = (b.name || b.product_name || '').toLowerCase();
                const stockA = Number(a.stock_quantity ?? a.stock ?? 0);
                const stockB = Number(b.stock_quantity ?? b.stock ?? 0);
                const priceA = Number(a.price_per_case || a.price || 0);
                const priceB = Number(b.price_per_case || b.price || 0);

                if (sortBy === 'name-asc') return nameA.localeCompare(nameB);
                if (sortBy === 'name-desc') return nameB.localeCompare(nameA);
                if (sortBy === 'price-desc') return priceB - priceA;
                if (sortBy === 'price-asc') return priceA - priceB;
                if (sortBy === 'stock-asc') return stockA - stockB;
                if (sortBy === 'stock-desc') return stockB - stockA;
                return 0;
            });
    }, [products, searchQuery, selectedCategory, stockFilter, sortBy]);

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <DistributorNavbar />

            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/30 px-4 py-2.5 rounded-xl text-xs font-medium shadow-md">
                    {toastMessage}
                </div>
            )}

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                        <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                            Inventory
                        </h1>
                        {!loading && (
                            <span className="text-xs font-medium text-slate-400">
                                {products.length} {products.length === 1 ? 'product' : 'products'}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fetchProducts(true)}
                            disabled={refreshing}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-950 rounded-xl text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                            <span>Refresh</span>
                        </button>
                        <button
                            onClick={() => navigate('/inventory/add')}
                            className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <Plus size={14} />
                            <span>Add product</span>
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center justify-between text-xs">
                        <span>{error}</span>
                        <button onClick={() => fetchProducts()} className="font-semibold underline cursor-pointer">
                            Retry
                        </button>
                    </div>
                )}

                {/* Compact Summary Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15">
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Catalog SKUs</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">{kpis.totalProducts}</p>
                    </div>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Total stock</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {kpis.totalUnits.toLocaleString()}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setStockFilter(stockFilter === 'low' ? 'all' : 'low')}
                        className="p-4 sm:p-5 text-left hover:bg-[#F4FBF7] transition-colors cursor-pointer"
                    >
                        <p className="text-[11px] font-medium text-slate-500">Low stock (&le; 20)</p>
                        <p className="text-xl font-semibold text-amber-600 mt-1 tabular-nums">{kpis.lowStockCount}</p>
                    </button>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Catalog value</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            ₦{Number(kpis.totalCatalogValue).toLocaleString('en-NG')}
                        </p>
                    </div>
                </div>

                {/* Single Clean Search & Filter Bar */}
                <div className="flex flex-col md:flex-row md:items-center gap-2.5">
                    <div className="relative flex-1">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search products…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-10 pl-9 pr-8 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                aria-label="Clear search"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="h-10 px-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:border-[#24B36B] outline-none cursor-pointer"
                        >
                            <option value="all">All categories</option>
                            {categories.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>

                        <select
                            value={stockFilter}
                            onChange={(e) => setStockFilter(e.target.value)}
                            className="h-10 px-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:border-[#24B36B] outline-none cursor-pointer"
                        >
                            <option value="all">All stock</option>
                            <option value="in">In stock (&gt; 20)</option>
                            <option value="low">Low stock (&le; 20)</option>
                            <option value="out">Out of stock</option>
                        </select>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="h-10 px-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:border-[#24B36B] outline-none cursor-pointer"
                        >
                            <option value="name-asc">Name: A–Z</option>
                            <option value="name-desc">Name: Z–A</option>
                            <option value="price-desc">Price: High to low</option>
                            <option value="price-asc">Price: Low to high</option>
                            <option value="stock-asc">Stock: Low to high</option>
                            <option value="stock-desc">Stock: High to low</option>
                        </select>

                        <div className="hidden sm:flex items-center bg-slate-50/70 p-1 rounded-xl border border-slate-200 h-10">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                    viewMode === 'grid' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                                }`}
                                aria-label="Grid view"
                            >
                                <LayoutGrid size={15} />
                            </button>
                            <button
                                onClick={() => setViewMode('table')}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                    viewMode === 'table' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                                }`}
                                aria-label="List view"
                            >
                                <List size={15} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Inventory Content */}
                {loading ? (
                    <div className="py-20 text-center">
                        <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs text-slate-400">Loading inventory…</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="py-16 px-4 text-center rounded-2xl border border-slate-200/80 bg-[#F4FBF7]/50 max-w-md mx-auto">
                        <div className="w-11 h-11 bg-white border border-[#24B36B]/20 rounded-xl flex items-center justify-center mx-auto mb-3 text-[#1D955A]">
                            <Package size={20} />
                        </div>
                        <p className="text-sm font-semibold text-slate-950 mb-1">No products found</p>
                        <p className="text-xs text-slate-400 mb-4">Try clearing your search or filters.</p>
                        {(searchQuery || selectedCategory !== 'all' || stockFilter !== 'all') && (
                            <button
                                onClick={() => {
                                    setSearchQuery('');
                                    setSelectedCategory('all');
                                    setStockFilter('all');
                                }}
                                className="px-4 py-2 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-xs font-semibold cursor-pointer"
                            >
                                Reset filters
                            </button>
                        )}
                    </div>
                ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {filteredProducts.map((product) => {
                            const productId = product.id || product.product_id;
                            const stockLevel = Number(product.stock_quantity ?? product.stock ?? product.quantity ?? 0);
                            const price = Number(product.price_per_case || product.price || product.unit_price || 0);
                            const isLow = stockLevel > 0 && stockLevel <= 20;
                            const isOut = stockLevel === 0;

                            return (
                                <div
                                    key={productId}
                                    className="bg-white rounded-2xl border border-slate-200/80 hover:border-[#24B36B]/40 transition-colors overflow-hidden flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="aspect-[4/3] w-full bg-slate-50/60 border-b border-slate-100 relative flex items-center justify-center p-5">
                                            {isOut ? (
                                                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-50 text-red-600 border border-red-200">
                                                    Out of stock
                                                </span>
                                            ) : isLow ? (
                                                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                                    Low: {stockLevel}
                                                </span>
                                            ) : null}

                                            {product.image_url ? (
                                                <img
                                                    src={product.image_url}
                                                    alt={product.name || 'Product'}
                                                    className="max-h-full max-w-full object-contain"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <Package size={32} className="text-slate-300" />
                                            )}
                                        </div>

                                        <div className="p-4">
                                            <h3 className="text-sm font-medium text-slate-950 truncate">
                                                {product.name || product.product_name}
                                            </h3>
                                            <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
                                                <span className="truncate">{product.category || 'General'}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingStockProduct(product);
                                                        setStockInputValue(String(stockLevel));
                                                    }}
                                                    className={`font-medium hover:underline cursor-pointer ${
                                                        isOut ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-[#1D955A]'
                                                    }`}
                                                >
                                                    {stockLevel} units
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="px-4 pb-4 flex items-center justify-between gap-2">
                                        <span className="text-base font-semibold text-slate-950 tabular-nums">
                                            ₦{price.toLocaleString('en-NG')}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => navigate(`/inventory/edit/${productId}`)}
                                                className="h-8 px-3 rounded-lg bg-[#F4FBF7] hover:bg-[#24B36B] text-[#1D955A] hover:text-white border border-[#24B36B]/25 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                                            >
                                                <Edit2 size={12} />
                                                <span>Edit</span>
                                            </button>
                                            <button
                                                onClick={() => setProductToDelete(product)}
                                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                                                aria-label="Remove product"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                        {filteredProducts.map((product) => {
                            const productId = product.id || product.product_id;
                            const stockLevel = Number(product.stock_quantity ?? product.stock ?? 0);
                            const price = Number(product.price_per_case || product.price || 0);
                            const isLow = stockLevel > 0 && stockLevel <= 20;
                            const isOut = stockLevel === 0;

                            return (
                                <div
                                    key={productId}
                                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                                >
                                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                        <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 p-1.5 shrink-0 flex items-center justify-center">
                                            {product.image_url ? (
                                                <img src={product.image_url} alt="" className="h-full w-full object-contain" />
                                            ) : (
                                                <Package size={16} className="text-slate-300" />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-950 truncate">
                                                {product.name || product.product_name}
                                            </p>
                                            <p className="text-xs text-slate-400 truncate">
                                                {[product.category || 'General', product.sku ? `SKU ${product.sku}` : null]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingStockProduct(product);
                                                setStockInputValue(String(stockLevel));
                                            }}
                                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer ${
                                                isOut
                                                    ? 'bg-red-50 text-red-600'
                                                    : isLow
                                                    ? 'bg-amber-50 text-amber-700'
                                                    : 'bg-[#F4FBF7] text-[#1D955A]'
                                            }`}
                                        >
                                            {stockLevel} units
                                        </button>

                                        <span className="text-sm font-semibold text-slate-950 tabular-nums">
                                            ₦{price.toLocaleString('en-NG')}
                                        </span>

                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => navigate(`/inventory/edit/${productId}`)}
                                                className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#1D955A] hover:bg-[#F4FBF7] cursor-pointer"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => setProductToDelete(product)}
                                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                                                aria-label="Remove product"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Delete Confirmation Modal */}
            {productToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-2xs">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-slate-200 shadow-xl">
                        <h3 className="text-base font-semibold text-slate-950 mb-1.5">Remove product?</h3>
                        <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                            Remove <strong className="text-slate-900">{productToDelete.name}</strong> from your catalog?
                        </p>
                        <div className="flex items-center justify-end gap-2">
                            <button
                                onClick={() => setProductToDelete(null)}
                                className="h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                disabled={actionLoadingId !== null}
                                onClick={handleConfirmDelete}
                                className="h-9 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                            >
                                {actionLoadingId ? 'Removing…' : 'Remove'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Stock Update Modal */}
            {editingStockProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-2xs">
                    <form
                        onSubmit={handleQuickStockSave}
                        className="bg-white rounded-2xl max-w-sm w-full p-6 border border-slate-200 shadow-xl"
                    >
                        <h3 className="text-base font-semibold text-slate-950 mb-1">Update stock</h3>
                        <p className="text-xs text-slate-400 mb-4 truncate">{editingStockProduct.name}</p>

                        <input
                            type="number"
                            min="0"
                            value={stockInputValue}
                            onChange={(e) => setStockInputValue(e.target.value)}
                            className="w-full h-11 px-3.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:border-[#24B36B] outline-none mb-5"
                            placeholder="Units in stock"
                            autoFocus
                            required
                        />

                        <div className="flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setEditingStockProduct(null)}
                                className="h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoadingId !== null}
                                className="h-9 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                            >
                                {actionLoadingId ? 'Saving…' : 'Save'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default InventoryPage;
