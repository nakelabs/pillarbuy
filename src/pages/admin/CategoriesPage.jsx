import React, { useState, useEffect, useCallback } from 'react';
import { FolderPlus, Trash2, Tag } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import categoryService from '@/services/category.service';

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [newName, setNewName] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await categoryService.getAll();
            const list = Array.isArray(data) ? data : data?.categories || data?.items || [];
            setCategories(list);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to load categories.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newName.trim()) return;
        setSubmitting(true);
        setError('');
        try {
            await categoryService.create(newName.trim());
            setNewName('');
            fetchCategories();
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to create category.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this category?')) return;
        try {
            await categoryService.remove(id);
            setCategories((prev) => prev.filter((c) => (c.id || c.category_id) !== id));
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to delete category.');
        }
    };

    return (
        <AdminLayout>
            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                    Categories
                </h1>

                {error && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
                )}

                <form
                    onSubmit={handleCreate}
                    className="bg-[#F4FBF7]/70 rounded-2xl border border-[#24B36B]/20 p-4 flex gap-2.5"
                >
                    <input
                        type="text"
                        placeholder="New category name (e.g. Beverages)"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="flex-1 h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:border-[#24B36B] outline-none"
                        required
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="h-10 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                    >
                        <FolderPlus size={14} />
                        <span>{submitting ? 'Adding…' : 'Add'}</span>
                    </button>
                </form>

                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="py-12 text-center text-xs text-slate-400">Loading categories…</div>
                    ) : categories.length === 0 ? (
                        <div className="py-12 text-center text-xs text-slate-400">No categories found.</div>
                    ) : (
                        categories.map((cat) => {
                            const cid = cat.id || cat.category_id;
                            const cname = cat.name || cat.title || cat;
                            return (
                                <div
                                    key={cid || cname}
                                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <Tag size={14} className="text-[#1D955A]" />
                                        <span className="text-sm font-medium text-slate-950">{cname}</span>
                                    </div>
                                    {cid && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(cid)}
                                            className="w-8 h-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                                            aria-label={`Delete ${cname}`}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </main>
        </AdminLayout>
    );
}
