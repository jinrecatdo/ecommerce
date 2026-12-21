import { ChevronLeft, ChevronRight, LayoutGrid, Package } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { categoryApi } from '../../api/categoryApi';
import type { Category } from '../../types/category';

export function CategoryBar() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeCategoryId = searchParams.get('categoryId') ?? '';

  useEffect(() => {
    let isMounted = true;
    categoryApi
      .getActiveCategories()
      .then((data) => {
        if (isMounted) setCategories(data);
      })
      .catch(() => {
        if (isMounted) setCategories([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectCategory = (categoryId?: number) => {
    const nextParams = new URLSearchParams(searchParams);
    if (categoryId === undefined) {
      nextParams.delete('categoryId');
    } else {
      nextParams.set('categoryId', String(categoryId));
    }
    nextParams.set('page', '0');
    navigate(`/?${nextParams.toString()}`);
  };

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const offset = direction === 'left' ? -360 : 360;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Danh mục sản phẩm"
      className="relative rounded-md border border-slate-200 bg-white shadow-xs"
    >
      {/* Shopee-style Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <h2 className="text-sm font-bold tracking-wide text-slate-800 uppercase">
          Danh mục
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label="Danh mục trước"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-600 hover:text-blue-600"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label="Danh mục tiếp theo"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-600 hover:text-blue-600"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Shopee-style Grid Strip */}
      <div
        ref={scrollRef}
        className="flex overflow-x-auto scroll-smooth"
      >
        {/* All Categories Tile */}
        <button
          type="button"
          onClick={() => handleSelectCategory(undefined)}
          className={`group flex w-28 shrink-0 cursor-pointer flex-col items-center justify-start border-r border-slate-100 px-2 py-4 text-center transition-all hover:bg-blue-50/50 sm:w-32 ${
            activeCategoryId === ''
              ? 'bg-blue-50/70 ring-1 ring-inset ring-blue-600'
              : ''
          }`}
        >
          <div
            className={`mb-2.5 flex h-14 w-14 items-center justify-center rounded-full border transition-transform group-hover:scale-105 ${
              activeCategoryId === ''
                ? 'border-blue-600 bg-slate-950 text-white'
                : 'border-slate-200 bg-slate-100 text-slate-700'
            }`}
          >
            <LayoutGrid className="h-6 w-6" />
          </div>
          <span
            className={`line-clamp-2 text-xs font-medium ${
              activeCategoryId === ''
                ? 'font-semibold text-blue-700'
                : 'text-slate-700 group-hover:text-blue-700'
            }`}
          >
            Tất cả
          </span>
        </button>

        {isLoading
          ? Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="flex w-28 shrink-0 flex-col items-center border-r border-slate-100 px-2 py-4 sm:w-32"
              >
                <div className="mb-2.5 h-14 w-14 animate-pulse rounded-full bg-slate-200" />
                <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
              </div>
            ))
          : categories.map((cat) => {
              const isSelected = activeCategoryId === String(cat.id);
              const thumb = cat.imageUrl || cat.iconUrl;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`group flex w-28 shrink-0 cursor-pointer flex-col items-center justify-start border-r border-slate-100 px-2 py-4 text-center transition-all hover:bg-blue-50/50 sm:w-32 ${
                    isSelected
                      ? 'bg-blue-50/70 ring-1 ring-inset ring-blue-600'
                      : ''
                  }`}
                >
                  <div
                    className={`mb-2.5 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border transition-transform group-hover:scale-105 ${
                      isSelected
                        ? 'border-blue-600 bg-white'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={cat.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package
                        className={`h-6 w-6 ${
                          isSelected ? 'text-blue-600' : 'text-slate-600'
                        }`}
                      />
                    )}
                  </div>
                  <span
                    className={`line-clamp-2 text-xs leading-tight ${
                      isSelected
                        ? 'font-semibold text-blue-700'
                        : 'font-medium text-slate-700 group-hover:text-blue-700'
                    }`}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })}
      </div>
    </section>
  );
}
