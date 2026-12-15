import { ArrowRight, Award, Glasses, Ruler, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { navigateTo } = useStore();

  return (
    <div className="bg-white">
      {/* Editorial Intro Section */}
      <section className="bg-[#F4F8FF] border-b border-black/8 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Infinity Eyewear · Home of Sand Peter
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] text-[#111111] text-balance">
              Architectural Spectacle Frames Built for Everyday Poise
            </h1>
            <p className="text-base leading-relaxed text-[#52525B]">
              Infinity Eyewear is dedicated exclusively to precision optical spectacle frames.
              Through our flagship brand <strong className="text-[#111111]">Sand Peter</strong>,
              every silhouette balances featherweight bridge ergonomics with enduring Italian
              acetate and Japanese beta-titanium craftsmanship.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('shop', { category: 'All' })}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer min-h-[44px]"
              >
                <span>Explore Spectacle Frames</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('contact')}
                className="inline-flex items-center gap-2 rounded-lg border border-black/12 bg-white px-6 py-3 text-sm font-semibold text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer min-h-[44px]"
              >
                <span>Visit Our Showroom</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-black/8 bg-[#F7F6F5]">
            <img
              src="/src/assets/images/hero_optical_spectacles_1797327814872.jpg"
              alt="Sand Peter optical spectacle frames inside Infinity Eyewear showroom"
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Craftsmanship Pillars */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#1D4ED8]">Frame Engineering</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
              What Defines Every Sand Peter Spectacle Frame
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-xl border border-black/8 bg-white p-6 space-y-3">
              <Glasses className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#111111]">
                Japanese Beta-Titanium
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                Hypoallergenic, memory-elastic titanium frames weighing as little as 12 grams for
                zero nose-bridge fatigue.
              </p>
            </div>

            <div className="rounded-xl border border-black/8 bg-white p-6 space-y-3">
              <Award className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#111111]">
                Italian Mazzucchelli Acetate
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                Plant-derived cellulose acetate cured for dimensional stability and hand-tumbled in
                beechwood chips for a deep luster.
              </p>
            </div>

            <div className="rounded-xl border border-black/8 bg-white p-6 space-y-3">
              <Ruler className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#111111]">
                Exact Millimeter Geometry
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                Every Sand Peter frame publishes exact eye width, bridge width, and temple arm
                measurements for confident sizing.
              </p>
            </div>

            <div className="rounded-xl border border-black/8 bg-white p-6 space-y-3">
              <ShieldCheck className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#111111]">
                Five-Barrel Hinge Strength
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                Reinforced stainless steel and monoblock titanium hinges engineered to keep smooth
                temple tension through years of wear.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
