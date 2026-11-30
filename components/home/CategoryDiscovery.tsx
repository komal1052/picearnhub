"use client";

import { Compass } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { FEATURED_CATEGORIES } from "@/lib/categories";

interface CategoryDiscoveryProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onOpenAllCategories: () => void;
}

export default function CategoryDiscovery({
  selectedCategory,
  onSelectCategory,
  onOpenAllCategories,
}: CategoryDiscoveryProps) {
  const { dict } = useLanguage();

  return (
    <section
      id="discovery-strip"
      className="bg-brand-lavender p-4 sm:p-5 rounded-3xl border border-purple-200/70 shadow-sm space-y-3.5"
    >
      <div className="space-y-0.5">
        <h2 className="text-sm md:text-base font-black text-brand-text flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-brand-purple text-white flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </span>
          <span>{dict.discovery.heading}</span>
        </h2>
        <p className="text-[11px] sm:text-xs text-brand-muted pl-9">{dict.discovery.subheading}</p>
      </div>

      {/* Category Pills Rail + "All Categories" anchored at FAR RIGHT END inside the section */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 min-w-0">
          {FEATURED_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.value;
            const label = dict.discovery.cats[cat.labelKey];
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => {
                  onSelectCategory(isSelected ? "ALL" : cat.value);
                  document.getElementById("trending-gallery")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-all shrink-0 shadow-2xs group ${
                  isSelected
                    ? "bg-brand-purple text-white border-brand-purple shadow-sm"
                    : "bg-white border-purple-200/80 text-brand-text hover:border-brand-purple"
                }`}
              >
                <img
                  src={cat.img}
                  alt={label}
                  className="w-7 h-7 rounded-full object-cover shrink-0 group-hover:scale-105 transition-transform"
                />
                <span className="text-xs font-bold whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Far-right end inside the category section */}
        <div className="shrink-0 flex justify-end">
          <button
            type="button"
            onClick={onOpenAllCategories}
            className="px-4 py-2 rounded-full bg-white hover:bg-purple-50 text-brand-purple hover:text-brand-deep border border-purple-200 font-bold text-xs shadow-xs transition-colors whitespace-nowrap"
          >
            {dict.discovery.allCategories}
          </button>
        </div>
      </div>
    </section>
  );
}
