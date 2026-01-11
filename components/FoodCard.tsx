'use client';

import { FoodItem } from '@/lib/types';
import { formatDate } from '@/lib/utils';

interface FoodCardProps {
    item: FoodItem;
    onEdit?: (item: FoodItem) => void;
    onDelete?: (id: string) => void;
    showActions?: boolean;
}

export default function FoodCard({ item, onEdit, onDelete, showActions = false }: FoodCardProps) {
    return (
        <div className="glass-card p-4 rounded-xl animate-fadeIn">
            <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold text-white">{item.name}</h3>
                {showActions && (
                    <div className="flex gap-2">
                        {onEdit && (
                            <button
                                onClick={() => onEdit(item)}
                                className="text-sm px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                            >
                                Edit
                            </button>
                        )}
                        {onDelete && (
                            <button
                                onClick={() => onDelete(item.id)}
                                className="text-sm px-3 py-1 rounded-lg bg-red-500/30 hover:bg-red-500/50 transition-colors"
                            >
                                Delete
                            </button>
                        )}
                    </div>
                )}
            </div>

            <p className="text-white/80 mb-3">💰 {item.price}</p>

            <div className="flex flex-wrap gap-2 mb-3">
                {item.tags.map((tag) => (
                    <span key={tag} className="tag-badge">
                        {tag}
                    </span>
                ))}
            </div>

            <div className="flex justify-between items-center text-sm text-white/60">
                <span>Last picked: {formatDate(item.lastPicked)}</span>
                {item.mapsUrl && (
                    <a
                        href={item.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/80 hover:text-white transition-colors underline"
                    >
                        📍 Maps
                    </a>
                )}
            </div>
        </div>
    );
}
