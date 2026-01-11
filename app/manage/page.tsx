'use client';

import { useState, useEffect } from 'react';

import { FoodItem } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import {
    getFoodItemsAction,
    addFoodItemAction,
    updateFoodItemAction,
    deleteFoodItemAction,
    exportDataAction,
    importDataAction,
} from '../actions';
import { clsx } from 'clsx';

export default function ManagePage() {
    const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadFoodItems();
    }, []);

    async function loadFoodItems() {
        const result = await getFoodItemsAction();
        if (result.success && result.data) {
            setFoodItems(result.data);
        } else {
            setError(result.error || 'Failed to load food items');
        }
    }

    const filteredItems = foodItems.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);

        try {
            let result;
            if (editingItem) {
                result = await updateFoodItemAction(editingItem.id, formData);
            } else {
                result = await addFoodItemAction(formData);
            }

            if (result.success) {
                await loadFoodItems();
                setShowAddForm(false);
                setEditingItem(null);
            } else {
                setError(result.error || 'Failed to save item');
            }
        } catch (err) {
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this item?')) return;

        setLoading(true);
        const result = await deleteFoodItemAction(id);

        if (result.success) {
            await loadFoodItems();
        } else {
            setError(result.error || 'Failed to delete item');
        }
        setLoading(false);
    }

    function handleEdit(item: FoodItem) {
        setEditingItem(item);
        setShowAddForm(true);
    }

    function handleCancelEdit() {
        setEditingItem(null);
        setShowAddForm(false);
    }

    async function handleExport() {
        setLoading(true);
        const result = await exportDataAction();

        if (result.success && result.data) {
            const blob = new Blob([result.data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `food-data-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
        } else {
            setError(result.error || 'Failed to export data');
        }
        setLoading(false);
    }

    async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const jsonData = event.target?.result as string;
                const result = await importDataAction(jsonData);

                if (result.success) {
                    await loadFoodItems();
                    alert('Data imported successfully!');
                } else {
                    setError(result.error || 'Failed to import data');
                }
            } catch (err) {
                setError('Invalid JSON file');
            } finally {
                setLoading(false);
            }
        };
        reader.readAsText(file);
    }

    return (
        <div className="animate-fadeIn">
            <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-[var(--secondary)] mb-1">Pages / Database</p>
                    <h1 className="text-3xl font-bold text-[var(--text-main)]">
                        Food Database
                    </h1>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="btn-primary"
                    >
                        + Add New Food
                    </button>
                    <button onClick={handleExport} className="btn-secondary" disabled={loading}>
                        Export JSON
                    </button>
                    <label className="btn-secondary cursor-pointer">
                        Import JSON
                        <input
                            type="file"
                            accept=".json"
                            onChange={handleImport}
                            className="hidden"
                        />
                    </label>
                </div>
            </header>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium animate-fadeIn">
                    ⚠️ {error}
                </div>
            )}

            <div className="grid grid-cols-1 gap-6">
                {/* Search and Filters placeholder if needed */}
                <div className="horizon-card !p-4 flex items-center gap-4">
                    <div className="flex-1 relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">🔍</span>
                        <input
                            type="text"
                            placeholder="Filter items by name or tags..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full !pl-12 !py-3 !bg-[#F4F7FE] border-none focus:ring-2 focus:ring-[var(--primary)]"
                        />
                    </div>
                </div>

                {/* Add/Edit Form Overlay or Section */}
                {showAddForm && (
                    <div className="horizon-card animate-scaleIn border-[var(--primary)] border-2">
                        <h2 className="text-xl font-bold text-[var(--text-main)] mb-6">
                            {editingItem ? 'Edit Food Item' : 'Add New Food Item'}
                        </h2>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-[var(--text-main)] mb-2 uppercase tracking-wider">Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        defaultValue={editingItem?.name}
                                        required
                                        placeholder="e.g., Nasi Padang Sederhana"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[var(--text-main)] mb-2 uppercase tracking-wider">Price *</label>
                                    <input
                                        type="text"
                                        name="price"
                                        defaultValue={editingItem?.price}
                                        required
                                        placeholder="e.g., 30k - 50k"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-[var(--text-main)] mb-2 uppercase tracking-wider">Tags (comma-separated) *</label>
                                    <input
                                        type="text"
                                        name="tags"
                                        defaultValue={editingItem?.tags.join(', ')}
                                        required
                                        placeholder="e.g., Indonesian, Spicy, Lunch"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[var(--text-main)] mb-2 uppercase tracking-wider">Google Maps URL (optional)</label>
                                    <input
                                        type="url"
                                        name="mapsUrl"
                                        defaultValue={editingItem?.mapsUrl}
                                        placeholder="https://maps.google.com/..."
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2 flex gap-4 pt-4 border-t border-[var(--border-color)]">
                                <button type="submit" className="btn-primary flex-1" disabled={loading}>
                                    {loading ? 'Saving...' : editingItem ? 'Update Item' : 'Add to Database'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Data Table */}
                <div className="horizon-card overflow-hidden !p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-[var(--border-color)]">
                                    <th className="p-6 text-xs font-bold text-[var(--secondary)] uppercase tracking-wider">Name</th>
                                    <th className="p-6 text-xs font-bold text-[var(--secondary)] uppercase tracking-wider">Price</th>
                                    <th className="p-6 text-xs font-bold text-[var(--secondary)] uppercase tracking-wider">Tags</th>
                                    <th className="p-6 text-xs font-bold text-[var(--secondary)] uppercase tracking-wider">Last Picked</th>
                                    <th className="p-6 text-xs font-bold text-[var(--secondary)] uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-color)]">
                                {filteredItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-12 text-center text-[var(--secondary)] font-medium">
                                            {searchTerm ? 'No items found matching your search.' : 'No food items yet. Click "Add New Food" to get started!'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredItems.map((item) => (
                                        <tr key={item.id} className="hover:bg-[#F4F7FE] transition-colors group">
                                            <td className="p-6">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-[var(--text-main)]">{item.name}</span>
                                                    {item.mapsUrl && (
                                                        <a
                                                            href={item.mapsUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-xs text-[var(--primary)] font-bold hover:underline mt-1"
                                                        >
                                                            📍 Open in Maps
                                                        </a>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-6 text-sm font-medium text-[var(--text-main)]">{item.price}</td>
                                            <td className="p-6">
                                                <div className="flex flex-wrap gap-2">
                                                    {item.tags.map((tag) => (
                                                        <span key={tag} className="text-[10px] font-bold bg-[#E9EDF7] text-[var(--text-main)] px-3 py-1 rounded-full uppercase tracking-wider">
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="p-6 text-sm font-medium text-[var(--secondary)]">
                                                {formatDate(item.lastPicked)}
                                            </td>
                                            <td className="p-6">
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => handleEdit(item)}
                                                        className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#F4F7FE] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-all text-sm shadow-sm"
                                                        title="Edit"
                                                    >
                                                        ✏️
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item.id)}
                                                        className="w-9 h-9 flex items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all text-sm shadow-sm"
                                                        title="Delete"
                                                    >
                                                        🗑️
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
