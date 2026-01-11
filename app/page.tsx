'use client';

import { useState, useEffect } from 'react';
import FilterPanel from '@/components/FilterPanel';
import GachaButton from '@/components/GachaButton';
import ResultDisplay from '@/components/ResultDisplay';
import { FoodItem, GachaResult } from '@/lib/types';
import { getAllTags } from '@/lib/utils';
import { getFoodItemsAction, performGachaAction } from './actions';

export default function Home() {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [gachaResult, setGachaResult] = useState<GachaResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const availableTags = getAllTags(foodItems);
  const filteredItems = selectedTags.length === 0
    ? foodItems
    : foodItems.filter(item =>
      selectedTags.every(tag => item.tags.includes(tag))
    );

  function handleTagToggle(tag: string) {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  }

  function handleClearAll() {
    setSelectedTags([]);
  }

  async function handleGacha() {
    setLoading(true);
    setError(null);

    try {
      const result = await performGachaAction(selectedTags);

      if (result.success && result.data) {
        setGachaResult(result.data);
        // Reload items to update the lastPicked timestamp
        await loadFoodItems();
      } else {
        setError(result.error || 'Failed to perform gacha');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }

  function handleCloseResult() {
    setGachaResult(null);
  }

  async function handlePickAgain() {
    setGachaResult(null);
    await handleGacha();
  }

  return (
    <div className="animate-fadeIn">
      {/* Page Header */}
      <header className="mb-8">
        <p className="text-sm font-medium text-[var(--secondary)] mb-1">Pages / Dashboard</p>
        <h1 className="text-3xl font-bold text-[var(--text-main)]">
          Main Dashboard
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Filter and Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="horizon-card">
            <h3 className="text-lg font-bold text-[var(--text-main)] mb-4 flex items-center gap-2">
              <span>🎯</span> Preference
            </h3>
            <FilterPanel
              availableTags={availableTags}
              selectedTags={selectedTags}
              onTagToggle={handleTagToggle}
              onClearAll={handleClearAll}
              filteredCount={filteredItems.length}
              totalCount={foodItems.length}
            />
          </div>

          <div className="horizon-card !bg-[var(--primary)] !text-white">
            <h3 className="text-lg font-bold mb-2">How it works</h3>
            <p className="text-white/80 text-sm leading-relaxed">
              Our smart algorithm uses <span className="font-bold text-white">time-decay weighting</span> to give you fair and varied suggestions.
              Items you haven&apos;t eaten in a while are more likely to be picked!
            </p>
            <div className="mt-4 p-3 bg-white/10 rounded-xl text-xs font-medium">
              🎲 Higher weighting for older entries
            </div>
          </div>
        </div>

        {/* Right Column: Main Action */}
        <div className="lg:col-span-8">
          <div className="horizon-card h-full flex flex-col items-center justify-center p-12 text-center min-h-[400px]">
            {error && (
              <div className="mb-6 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-medium animate-fadeIn">
                ⚠️ {error}
              </div>
            )}

            <div className="mb-8">
              <div className="w-20 h-20 bg-[#F4F7FE] rounded-full flex items-center justify-center text-4xl mb-6 mx-auto">
                🍔
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-main)] mb-2">Ready to Decide?</h2>
              <p className="text-[var(--secondary)] max-w-md">
                We have {filteredItems.length} options matching your current filters. Let us handle the decision for you!
              </p>
            </div>

            <GachaButton
              onClick={handleGacha}
              disabled={filteredItems.length === 0}
              loading={loading}
            />
          </div>
        </div>
      </div>

      {/* Result Display Modal */}
      <ResultDisplay
        result={gachaResult}
        onClose={handleCloseResult}
        onPickAgain={handlePickAgain}
      />
    </div>
  );
}
