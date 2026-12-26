import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, LayoutGrid, List, Check, Plus, Package } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import productService from '@/services/product.service';
import distributorService from '@/services/distributor.service';

const WholesalerDashboard = () => {
    const { addToCart } = useCart();
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [sortBy, setSortBy] = useState('relevance');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedDistributor, setSelectedDistributor] = useState('all');
    const [showInStockOnly, setShowInStockOnly] = useState(false);
    const [addedNotice, setAddedNotice] = useState({});

    const [products, setProducts] = useState([]);
    const [distributors, setDistributors] = useState([]);
    const [allCategories, setAllCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const debounceTimer = useRef(null);

    useEffect(() => {
        debounceTimer.current = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 300);
        return () => clearTimeout(debounceTimer.current);
    }, [searchQuery]);

    useEffect(() => {
        const fetchDistributors = async () => {
            try {
                const data = await distributorService.getAllDistributors();
                const list = Array.isArray(data) ? data : data.distributors || data.data || [];
                setDistributors(list);
            } catch (err) {
                console.error('Failed to fetch distributors:', err);
            }
        };
        fetchDistributors();
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError(null);

                const params = { page_size: 100 };
                if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
                if (selectedCategory !== 'all') params.category = selectedCategory;
                if (showInStockOnly) params.available_only = true;
                if (selectedDistributor !== 'all') params.distributor_id = selectedDistributor;

                const data = await productService.getAll(params);
                const productList = Array.isArray(data) ? data : data.products || data.data || [];

                setProducts(productList);

                if (!debouncedSearch && selectedCategory === 'all' && !showInStockOnly) {
                    const cats = [...new Set(productList.map((p) => p.category).filter(Boolean))];
                    setAllCategories(cats);
                }
            } catch (err) {
                console.error('Failed to fetch products:', err);
                setProducts([]);
                setError('Failed to load products. Please check your connection and try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [debouncedSearch, selectedCategory, selectedDistributor, showInStockOnly]);

    const categories = [
        { id: 'all', name: 'All' },
        ...allCategories.map((cat) => ({
            id: cat,
            name: cat.charAt(0).toUpperCase() + cat.slice(1),
        })),
    ];

    const handleAddToCart = (product) => {
        const productId = product.id || product.product_id;

        addToCart(
            {
                ...product,
                id: productId,
                price: product.price_per_case || product.price || 0,
                image: product.image_url || '',
            },
            1,
        );

        setAddedNotice((prev) => ({ ...prev, [productId]: true }));
        setTimeout(() => {
            setAddedNotice((prev) => ({ ...prev, [productId]: false }));
        }, 1400);
    };

    const formatPrice = (price) =>
        `₦${Number(price).toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

    const getSortedProducts = () => {
        const sorted = [...products];
        const getPrice = (p) => p.price_per_case || p.price || 0;
        switch (sortBy) {
            case 'price-low':
                sorted.sort((a, b) => getPrice(a) - getPrice(b));
                break;
            case 'price-high':
                sorted.sort((a, b) => getPrice(b) - getPrice(a));
                break;
            case 'name':
                sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
                break;
            case 'stock':
                sorted.sort((a, b) => (b.stock_quantity ?? b.stock ?? 0) - (a.stock_quantity ?? a.stock ?? 0));
                break;
            default:
                break;
        }
        return sorted;
    };

    const sortedProducts = getSortedProducts();

    const handleClearFilters = () => {
        setSearchQuery('');
        setDebouncedSearch('');
        setSelectedCategory('all');
        setSelectedDistributor('all');
        setShowInStockOnly(false);
        setSortBy('relevance');
    };

    const getDistributorName = (distributorId) => {
        if (!distributorId) return null;
        const d = distributors.find((dist) => (dist.id || dist.user_id || dist.distributor_id) === distributorId);
        return d ? d.business_name || d.name : null;
    };

    return (
        <div
            className="bg-white text-slate-950 antialiased min-h-screen flex flex-col"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <WholesalerNavbar />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Simple Page Header */}
                <div className="flex items-baseline justify-between gap-4 mb-6">
                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                        Catalog
                    </h1>
                    {!loading && (
                        <span className="text-xs font-medium text-slate-400">
                            {sortedProducts.length} {sortedProducts.length === 1 ? 'product' : 'products'}
                        </span>
                    )}
                </div>

                {/* Clean Single-Row Search & Filter Bar */}
                <div className="flex flex-col md:flex-row md:items-center gap-2.5 mb-4">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search products…"
                            className="w-full h-10 pl-9 pr-8 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                aria-label="Clear search"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={selectedDistributor}
                            onChange={(e) => setSelectedDistributor(e.target.value)}
                            className="h-10 px-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:border-[#24B36B] outline-none transition-colors cursor-pointer"
                        >
                            <option value="all">All distributors</option>
                            {distributors.map((d) => {
                                const dId = d.user_id || d.id || d.distributor_id;
                                const dName = d.business_name || d.name || `Distributor ${String(dId).slice(0, 8)}`;
                                return (
                                    <option key={dId} value={dId}>
                                        {dName}
                                    </option>
                                );
                            })}
                        </select>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="h-10 px-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:border-[#24B36B] outline-none transition-colors cursor-pointer"
                        >
                            <option value="relevance">Featured</option>
                            <option value="price-low">Price: Low to high</option>
                            <option value="price-high">Price: High to low</option>
                            <option value="name">Name: A–Z</option>
                            <option value="stock">Most stock</option>
                        </select>

                        <button
                            onClick={() => setShowInStockOnly(!showInStockOnly)}
                            className={`h-10 px-3.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                                showInStockOnly
                                    ? 'bg-[#24B36B] text-white border-[#24B36B]'
                                    : 'bg-slate-50/70 text-slate-600 border-slate-200 hover:text-slate-950'
                            }`}
                        >
                            In stock
                        </button>

                        <div className="hidden sm:flex items-center bg-slate-50/70 p-1 rounded-xl border border-slate-200 h-10">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                    viewMode === 'grid' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                                }`}
                                title="Grid view"
                                aria-label="Grid view"
                            >
                                <LayoutGrid size={15} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                    viewMode === 'list' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                                }`}
                                title="List view"
                                aria-label="List view"
                            >
                                <List size={15} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Minimal Category Pills */}
                {categories.length > 1 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-2 mb-6">
                        {categories.map((category) => {
                            const isSelected = selectedCategory === category.id;
                            return (
                                <button
                                    key={category.id}
                                    onClick={() => setSelectedCategory(category.id)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                        isSelected
                                            ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/30'
                                            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                                    }`}
                                >
                                    {category.name}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Error Banner */}
                {error && (
                    <div className="p-4 mb-6 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-red-700 text-xs">
                        <span>{error}</span>
                        <button onClick={handleClearFilters} className="font-semibold underline cursor-pointer">
                            Reset
                        </button>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="py-24 flex flex-col items-center justify-center text-center">
                        <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mb-3" />
                        <p className="text-slate-400 text-xs font-medium">Loading catalog…</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && sortedProducts.length === 0 && (
                    <div className="py-20 px-4 text-center bg-[#F4FBF7]/60 rounded-2xl border border-[#24B36B]/15 max-w-md mx-auto mt-6">
                        <div className="w-12 h-12 bg-white rounded-xl border border-slate-200/80 flex items-center justify-center mx-auto mb-3 text-slate-400">
                            <Package size={22} />
                        </div>
                        <h3 className="text-sm font-semibold text-slate-950 mb-1">No products found</h3>
                        <p className="text-slate-500 text-xs mb-5">
                            Try adjusting your search or clearing active filters.
                        </p>
                        <button
                            onClick={handleClearFilters}
                            className="px-4 py-2 bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                            Clear filters
                        </button>
                    </div>
                )}

                {/* Simple Grid View */}
                {!loading && sortedProducts.length > 0 && viewMode === 'grid' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {sortedProducts.map((product) => {
                            const productId = product.id || product.product_id;
                            const price = product.price_per_case || product.price || 0;
                            const stock = product.stock_quantity ?? product.stock ?? 0;
                            const isOutOfStock = !product.is_available || stock <= 0;
                            const imageUrl = product.image_url || '';
                            const distributorName = getDistributorName(product.distributor_id);
                            const isAdded = addedNotice[productId];

                            return (
                                <div
                                    key={productId}
                                    className="group bg-white rounded-2xl border border-slate-200/80 hover:border-[#24B36B]/40 transition-colors flex flex-col overflow-hidden"
                                >
                                    {/* Clean Product Image */}
                                    <Link
                                        to={`/product/${productId}`}
                                        className="relative aspect-[4/3] bg-slate-50/60 p-6 flex items-center justify-center overflow-hidden border-b border-slate-100"
                                    >
                                        {isOutOfStock && (
                                            <span className="absolute top-3 right-3 bg-white/95 border border-slate-200 text-slate-500 text-[10px] font-medium px-2 py-0.5 rounded-full">
                                                Out of stock
                                            </span>
                                        )}
                                        {!isOutOfStock && stock <= 10 && (
                                            <span className="absolute top-3 right-3 bg-amber-50 border border-amber-200/80 text-amber-700 text-[10px] font-medium px-2 py-0.5 rounded-full">
                                                {stock} left
                                            </span>
                                        )}

                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={product.name}
                                                className={`h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 ${
                                                    isOutOfStock ? 'opacity-40 grayscale' : ''
                                                }`}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <Package size={36} className="text-slate-300" />
                                        )}
                                    </Link>

                                    {/* Clean Card Body */}
                                    <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                                        <div>
                                            <Link to={`/product/${productId}`}>
                                                <h3 className="text-sm font-medium text-slate-950 group-hover:text-[#1D955A] transition-colors line-clamp-1">
                                                    {product.name}
                                                </h3>
                                            </Link>
                                            <p className="text-xs text-slate-400 mt-0.5 truncate">
                                                {distributorName || product.category || 'Wholesale case'}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 pt-1">
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-base font-semibold text-slate-950 tracking-tight">
                                                    {formatPrice(price)}
                                                </span>
                                                <span className="text-[11px] text-slate-400">/ case</span>
                                            </div>

                                            <button
                                                onClick={() => handleAddToCart(product)}
                                                disabled={isOutOfStock}
                                                className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 shrink-0 ${
                                                    isOutOfStock
                                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                                        : isAdded
                                                        ? 'bg-[#1D955A] text-white cursor-pointer'
                                                        : 'bg-[#F4FBF7] hover:bg-[#24B36B] text-[#1D955A] hover:text-white border border-[#24B36B]/25 cursor-pointer'
                                                }`}
                                            >
                                                {isOutOfStock ? (
                                                    <span>Sold out</span>
                                                ) : isAdded ? (
                                                    <>
                                                        <Check size={13} />
                                                        <span>Added</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Plus size={13} />
                                                        <span>Add</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Simple List View */}
                {!loading && sortedProducts.length > 0 && viewMode === 'list' && (
                    <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                        {sortedProducts.map((product) => {
                            const productId = product.id || product.product_id;
                            const price = product.price_per_case || product.price || 0;
                            const stock = product.stock_quantity ?? product.stock ?? 0;
                            const isOutOfStock = !product.is_available || stock <= 0;
                            const imageUrl = product.image_url || '';
                            const distributorName = getDistributorName(product.distributor_id);
                            const isAdded = addedNotice[productId];

                            return (
                                <div
                                    key={productId}
                                    className="px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                                >
                                    <Link to={`/product/${productId}`} className="flex items-center gap-3.5 min-w-0 flex-1">
                                        <div className="w-12 h-12 bg-slate-50 rounded-xl p-1.5 shrink-0 border border-slate-100 flex items-center justify-center">
                                            {imageUrl ? (
                                                <img src={imageUrl} alt={product.name} className="h-full w-full object-contain" />
                                            ) : (
                                                <Package size={18} className="text-slate-300" />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-medium text-slate-950 hover:text-[#1D955A] transition-colors truncate">
                                                {product.name}
                                            </h3>
                                            <p className="text-xs text-slate-400 truncate">
                                                {[distributorName, isOutOfStock ? 'Out of stock' : `${stock} cases`]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </p>
                                        </div>
                                    </Link>

                                    <div className="flex items-center gap-4 shrink-0">
                                        <div className="text-right">
                                            <span className="text-sm font-semibold text-slate-950">{formatPrice(price)}</span>
                                            <span className="text-[11px] text-slate-400 ml-1">/ case</span>
                                        </div>

                                        <button
                                            onClick={() => handleAddToCart(product)}
                                            disabled={isOutOfStock}
                                            className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                                                isOutOfStock
                                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                                    : isAdded
                                                    ? 'bg-[#1D955A] text-white cursor-pointer'
                                                    : 'bg-[#F4FBF7] hover:bg-[#24B36B] text-[#1D955A] hover:text-white border border-[#24B36B]/25 cursor-pointer'
                                            }`}
                                        >
                                            {isOutOfStock ? (
                                                <span>Sold out</span>
                                            ) : isAdded ? (
                                                <>
                                                    <Check size={13} />
                                                    <span>Added</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Plus size={13} />
                                                    <span>Add</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

export default WholesalerDashboard;
