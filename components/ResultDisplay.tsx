'use client';

import { GachaResult } from '@/lib/types';
import { clsx } from 'clsx';
import { formatDate } from '@/lib/utils';

interface ResultDisplayProps {
    result: GachaResult | null;
    onClose: () => void;
    onPickAgain: () => void;
}

export default function ResultDisplay({
    result,
    onClose,
    onPickAgain,
}: ResultDisplayProps) {
    if (!result) return null;

    const { item, weight, totalCandidates } = result;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[var(--background)]/80 backdrop-blur-sm animate-fadeIn">
            {/* Modal Container */}
            <div
                className="w-full max-w-lg horizon-card !p-0 overflow-hidden animate-scaleIn"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Result Header/Visual */}
                <div className="bg-[var(--primary)] p-12 text-center text-white relative">
                    <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-5xl mb-6 mx-auto animate-bounce">
                        🎉
                    </div>
                    <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-white/70 mb-2">We Recommended</h2>
                    <h3 className="text-3xl font-black">{item.name}</h3>
                </div>

                {/* Content */}
                <div className="p-8 space-y-6">
                    <div className="flex items-center justify-center gap-8 py-4 border-b border-[var(--border-color)]">
                        <div className="text-center">
                            <p className="text-[10px] font-bold text-[var(--secondary)] uppercase tracking-wider mb-1">Price</p>
                            <p className="text-lg font-bold text-[var(--text-main)]">{item.price}</p>
                        </div>
                        <div className="w-px h-8 bg-[var(--border-color)]" />
                        <div className="text-center">
                            <p className="text-[10px] font-bold text-[var(--secondary)] uppercase tracking-wider mb-1">Weight Info</p>
                            <p className="text-sm font-bold text-[var(--primary)]">
                                {weight === 100 ? 'Fair Random' : `${weight} pts`}
                            </p>
                        </div>
                    </div>

                    <div className="bg-[#F4F7FE] p-4 rounded-xl">
                        <p className="text-xs font-bold text-[var(--secondary)] uppercase tracking-wider mb-1">Selection Logic</p>
                        <p className="text-sm text-[var(--text-main)]">
                            Selected from <span className="font-bold">{totalCandidates}</span> candidates.
                            {weight !== 100 && ` Increased chance based on ${weight} days since last visit.`}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center">
                        {item.tags.map((tag) => (
                            <span key={tag} className="text-[10px] font-bold bg-[#E9EDF7] text-[var(--text-main)] px-3 py-1 rounded-full uppercase tracking-wider">
                                {tag}
                            </span>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3 pt-4">
                        {item.mapsUrl && (
                            <a
                                href={item.mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary flex items-center justify-center gap-2"
                            >
                                📍 Open in Google Maps
                            </a>
                        )}
                        <div className="flex gap-3">
                            <button
                                onClick={onPickAgain}
                                className="btn-secondary flex-1"
                            >
                                🎲 Pick Again
                            </button>
                            <button
                                onClick={onClose}
                                className="btn-secondary flex-1 !bg-white border border-[var(--border-color)]"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Backdrop Close */}
            <div className="absolute inset-0 -z-10" onClick={onClose} />
        </div>
    );
}
