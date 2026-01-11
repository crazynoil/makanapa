'use client';

import { clsx } from 'clsx';

interface FilterPanelProps {
    availableTags: string[];
    selectedTags: string[];
    onTagToggle: (tag: string) => void;
    onClearAll: () => void;
    filteredCount: number;
    totalCount: number;
}

export default function FilterPanel({
    availableTags,
    selectedTags,
    onTagToggle,
    onClearAll,
    filteredCount,
    totalCount,
}: FilterPanelProps) {
    return (
        <div className="animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-[var(--secondary)] uppercase tracking-wider">
                    {filteredCount === totalCount
                        ? `All items (${totalCount})`
                        : `Filtered: ${filteredCount} / ${totalCount}`}
                </span>
                {selectedTags.length > 0 && (
                    <button
                        onClick={onClearAll}
                        className="text-xs font-bold text-[var(--primary)] hover:underline transition-all"
                    >
                        Clear All
                    </button>
                )}
            </div>

            <div className="flex flex-wrap gap-2">
                {availableTags.map((tag) => {
                    const isActive = selectedTags.includes(tag);
                    return (
                        <button
                            key={tag}
                            onClick={() => onTagToggle(tag)}
                            className={clsx(
                                'px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm',
                                isActive
                                    ? 'bg-[var(--primary)] text-white'
                                    : 'bg-[#F4F7FE] text-[var(--text-main)] hover:bg-[#E9EDF7]'
                            )}
                        >
                            {tag}
                        </button>
                    );
                })}
            </div>

            {availableTags.length === 0 && (
                <p className="text-sm text-[var(--secondary)] italic">
                    No tags available yet.
                </p>
            )}
        </div>
    );
}
