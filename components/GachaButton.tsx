'use client';

interface GachaButtonProps {
    onClick: () => void;
    disabled: boolean;
    loading: boolean;
}

export default function GachaButton({ onClick, disabled, loading }: GachaButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={disabled || loading}
            className={`
        btn-primary text-lg !px-12 !py-5 flex items-center gap-3 active:scale-95 transition-all
        ${loading ? 'animate-pulse opacity-80' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
        >
            <span className="text-2xl">
                {loading ? '⌛' : '🎲'}
            </span>
            <span>
                {loading ? 'Deciding...' : 'Pick My Meal!'}
            </span>
        </button>
    );
}
