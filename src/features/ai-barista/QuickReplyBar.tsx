import React from "react";
import { ArrowUpRight } from "lucide-react";

interface QuickReplyBarProps {
  items: string[];
  disabled?: boolean;
  onSelect: (text: string) => void;
  compact?: boolean;
  label?: string;
}

export const QuickReplyBar: React.FC<QuickReplyBarProps> = ({
  items,
  disabled = false,
  onSelect,
  compact = false,
  label,
}) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-1.5">
      {label && (
        <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">{label}</p>
      )}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {items.map((text) => (
          <button
            key={text}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(text)}
            className={`group shrink-0 inline-flex items-center gap-1 rounded-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:border-amber-600 dark:hover:border-amber-500 hover:bg-amber-50/70 dark:hover:bg-amber-950/30 text-stone-700 dark:text-stone-200 hover:text-amber-800 dark:hover:text-amber-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
              compact ? "px-3 py-1.5 text-[11px] font-medium" : "px-3.5 py-2 text-xs font-medium"
            }`}
          >
            <span>{text}</span>
            <ArrowUpRight className="w-3 h-3 text-stone-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors" />
          </button>
        ))}
      </div>
    </div>
  );
};
