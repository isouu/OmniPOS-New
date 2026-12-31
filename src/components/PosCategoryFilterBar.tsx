import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, Star } from 'lucide-react';

export interface PosCategoryFilterItem {
  key: string;
  name: string;
  count: number;
}

export interface PosCategoryFilterBarProps {
  categories: PosCategoryFilterItem[];
  selectedCategories: string[];
  totalProductsCount: number;
  favoritesCount: number;
  allLabel: string;
  favoritesLabel: string;
  ariaLabel: string;
  scrollPrevLabel: string;
  scrollNextLabel: string;
  isRtl?: boolean;
  onSelectAll: () => void;
  onToggleCategory: (categoryKey: string) => void;
}

const BASE_CHIP_CLASS =
  'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium leading-none whitespace-nowrap select-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E05A47]';

const ACTIVE_CHIP_CLASS =
  'border-[#E05A47] bg-[#E05A47] text-white hover:border-[#CF4D3B] hover:bg-[#CF4D3B]';

const ALL_PRODUCTS_ACTIVE_CLASS =
  'border-[#102D55] bg-[#102D55] text-white hover:border-[#174A83] hover:bg-[#174A83] dark:border-[#174A83] dark:bg-[#174A83] dark:hover:border-[#1e5ba0] dark:hover:bg-[#1e5ba0] focus-visible:outline-[#174A83]';

const UNSELECTED_CHIP_CLASS =
  'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F1F5F9] hover:text-[#1E293B] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700/80 dark:hover:text-white';

const FAVORITES_UNSELECTED_CLASS =
  'border-[#F0E1B9] bg-[#FFFBF0] text-[#5C4410] hover:border-[#E5CB88] hover:bg-[#FEF6DC] dark:border-amber-500/35 dark:bg-amber-950/35 dark:text-amber-200 dark:hover:border-amber-400/50 dark:hover:bg-amber-950/55';

const ACTIVE_COUNT_CLASS =
  'inline-flex min-w-[18px] items-center justify-center rounded-full bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none tabular-nums text-white';

const UNSELECTED_COUNT_CLASS =
  'inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#E2E8F0]/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none tabular-nums text-[#64748B] dark:bg-slate-700 dark:text-slate-300';

const FAVORITES_COUNT_CLASS =
  'inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#F2E4BC]/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none tabular-nums text-[#7C5A10] dark:bg-amber-900/50 dark:text-amber-200';

export const PosCategoryFilterBar: React.FC<PosCategoryFilterBarProps> = ({
  categories,
  selectedCategories,
  totalProductsCount,
  favoritesCount,
  allLabel,
  favoritesLabel,
  ariaLabel,
  scrollPrevLabel,
  scrollNextLabel,
  isRtl = false,
  onSelectAll,
  onToggleCategory,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);

  const updateScrollIndicators = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 1) {
      setCanScrollStart(false);
      setCanScrollEnd(false);
      return;
    }
    const offset = Math.abs(el.scrollLeft);
    setCanScrollStart(offset > 2);
    setCanScrollEnd(offset < maxScroll - 2);
  }, []);

  useEffect(() => {
    updateScrollIndicators();
    const el = scrollRef.current;
    if (!el) return;

    const handleResize = () => updateScrollIndicators();
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [categories.length, updateScrollIndicators]);

  const scrollByDirection = (direction: 'start' | 'end') => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(180, Math.round(el.clientWidth * 0.6));
    const sign = isRtl
      ? direction === 'end'
        ? -1
        : 1
      : direction === 'end'
        ? 1
        : -1;
    el.scrollBy({ left: sign * distance, behavior: 'smooth' });
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault();
      el.scrollLeft += isRtl ? -event.deltaY : event.deltaY;
    }
  };

  const isAllSelected = selectedCategories.length === 0;
  const isFavoritesSelected = selectedCategories.includes('favorites');

  return (
    <div className="relative shrink-0 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] dark:border-slate-700/80 dark:bg-[#162032]">
      {canScrollStart && (
        <div className="pointer-events-none absolute inset-y-0 start-0 z-10 flex items-center rounded-s-lg bg-gradient-to-r from-[#FFFFFF] via-[#FFFFFF]/90 to-transparent ps-1.5 pe-4 rtl:bg-gradient-to-l dark:from-[#162032] dark:via-[#162032]/90">
          <button
            type="button"
            tabIndex={-1}
            aria-label={scrollPrevLabel}
            onClick={() => scrollByDirection('start')}
            className="pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#1E293B] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          </button>
        </div>
      )}

      <div
        ref={scrollRef}
        role="group"
        aria-label={ariaLabel}
        onScroll={updateScrollIndicators}
        onWheel={handleWheel}
        className="no-scrollbar flex items-center gap-2 overflow-x-auto px-2.5 py-2"
      >
        <button
          type="button"
          aria-pressed={isAllSelected}
          onClick={onSelectAll}
          className={`${BASE_CHIP_CLASS} ${isAllSelected ? ALL_PRODUCTS_ACTIVE_CLASS : UNSELECTED_CHIP_CLASS}`}
        >
          <LayoutGrid
            className={`h-3.5 w-3.5 shrink-0 ${
              isAllSelected ? 'text-white' : 'text-[#174A83] dark:text-sky-400'
            }`}
          />
          <span>{allLabel}</span>
          <span className={isAllSelected ? ACTIVE_COUNT_CLASS : UNSELECTED_COUNT_CLASS}>
            {totalProductsCount}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={isFavoritesSelected}
          onClick={() => onToggleCategory('favorites')}
          className={`${BASE_CHIP_CLASS} ${
            isFavoritesSelected ? ACTIVE_CHIP_CLASS : FAVORITES_UNSELECTED_CLASS
          }`}
        >
          <Star
            className={`h-3.5 w-3.5 shrink-0 ${
              isFavoritesSelected
                ? 'fill-[#FDE68A] text-[#FDE68A]'
                : 'fill-[#F5C542] text-[#D99B26] dark:fill-amber-400 dark:text-amber-400'
            }`}
          />
          <span>{favoritesLabel}</span>
          <span className={isFavoritesSelected ? ACTIVE_COUNT_CLASS : FAVORITES_COUNT_CLASS}>
            {favoritesCount}
          </span>
        </button>

        {categories.length > 0 && (
          <span
            aria-hidden="true"
            className="mx-0.5 h-5 w-px shrink-0 bg-[#E2E8F0] dark:bg-slate-700"
          />
        )}

        {categories.map((category) => {
          const isSelected = selectedCategories.includes(category.key);
          return (
            <button
              key={category.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggleCategory(category.key)}
              className={`${BASE_CHIP_CLASS} ${
                isSelected ? ACTIVE_CHIP_CLASS : UNSELECTED_CHIP_CLASS
              }`}
            >
              <span>{category.name}</span>
              <span className={isSelected ? ACTIVE_COUNT_CLASS : UNSELECTED_COUNT_CLASS}>
                {category.count}
              </span>
            </button>
          );
        })}
      </div>

      {canScrollEnd && (
        <div className="pointer-events-none absolute inset-y-0 end-0 z-10 flex items-center rounded-e-lg bg-gradient-to-l from-[#FFFFFF] via-[#FFFFFF]/90 to-transparent pe-1.5 ps-4 rtl:bg-gradient-to-r dark:from-[#162032] dark:via-[#162032]/90">
          <button
            type="button"
            tabIndex={-1}
            aria-label={scrollNextLabel}
            onClick={() => scrollByDirection('end')}
            className="pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#1E293B] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </button>
        </div>
      )}
    </div>
  );
};
