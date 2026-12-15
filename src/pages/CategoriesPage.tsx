import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CategoriesPage() {
  const { categories, products, navigateTo } = useStore();

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F4F8FF] border-b border-black/8 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Infinity Eyewear · Optical Collections
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] mt-1">
            Browse Sand Peter Categories
          </h1>
          <p className="text-sm sm:text-base text-[#52525B] mt-2 max-w-2xl">
            Explore our complete range of optical spectacle frame families engineered in
            Italian cellulose acetate, Japanese beta-titanium, and rimless silhouettes.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {categories.map((cat) => {
            const count = products.filter(
              (p) => p.primaryCategory === cat.name || p.categories.includes(cat.name)
            ).length;

            return (
              <article
                key={cat.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-black/8 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(17,17,17,0.07)]"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7F6F5]">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1D4ED8]">{cat.frameCountLabel}</span>
                      <span className="text-[#71717A] tabular-nums">{count} frames</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#111111]">{cat.name}</h2>
                    <p className="text-sm text-[#52525B] leading-relaxed">{cat.subtitle}</p>
                  </div>
                </div>

                <div className="border-t border-black/6 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => navigateTo('shop', { category: cat.name })}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer min-h-[42px]"
                  >
                    <span>Explore {cat.name}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
