import { ArrowRight, ChevronLeft, ChevronRight, Glasses, ShieldCheck, Star, Truck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export function HomePage() {
  const {
    banners,
    categories,
    products,
    reviews,
    settings,
    navigateTo,
    navigateByUrl,
  } = useStore();

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (activeSlide >= banners.length && banners.length > 0) {
      setActiveSlide(0);
    }
  }, [banners.length, activeSlide]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  const currentSlide = banners[activeSlide] ?? banners[0];
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const specialOffers = products
    .filter((p) => p.compareAtPrice && p.compareAtPrice > p.price)
    .slice(0, 3);
  const latestProducts = [...products].slice(0, 3);
  const topReviews = reviews.slice(0, 3);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '4.9';

  const handlePrevSlide = () => {
    if (banners.length === 0) return;
    setActiveSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNextSlide = () => {
    if (banners.length === 0) return;
    setActiveSlide((prev) => (prev + 1) % banners.length);
  };

  return (
    <div>
      {/* 1. AUTOMATIC HERO BANNER SLIDER */}
      <section aria-label="Featured Sand Peter Optical Spectacle Frames" className="relative bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:pt-8 sm:pb-14">
          {currentSlide && (
            <div className="relative overflow-hidden rounded-2xl border border-black/8 bg-[#F4F8FF]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  {currentSlide.layout === 'overlay' ? (
                    <div className="relative min-h-[440px] sm:min-h-[500px] lg:min-h-[540px] flex items-end">
                      <img
                        src={currentSlide.imageUrl}
                        alt={currentSlide.imageAlt || currentSlide.title}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full object-cover object-center"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/15"
                      />
                      <div className="relative z-10 w-full max-w-2xl p-6 sm:p-10 lg:p-14 text-white space-y-4">
                        {currentSlide.kicker && (
                          <p className="text-xs font-semibold tracking-wider text-[#93C5FD]">
                            {currentSlide.kicker}
                          </p>
                        )}
                        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.1] text-balance">
                          {currentSlide.title}
                        </h1>
                        <p className="text-sm sm:text-base leading-relaxed text-white/90 max-w-xl">
                          {currentSlide.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => navigateByUrl(currentSlide.buttonLink)}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer min-h-[44px]"
                          >
                            <span>{currentSlide.buttonText || 'Shop Frames'}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateTo('about')}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer min-h-[44px]"
                          >
                            <span>Our Craftsmanship</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[440px] sm:min-h-[500px] lg:min-h-[540px]">
                      <div className="lg:col-span-6 flex flex-col justify-center p-6 sm:p-10 lg:p-14 space-y-4 bg-[#F4F8FF]">
                        {currentSlide.kicker && (
                          <p className="text-xs font-semibold tracking-wider text-[#1D4ED8]">
                            {currentSlide.kicker}
                          </p>
                        )}
                        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.1] text-[#111111] text-balance">
                          {currentSlide.title}
                        </h1>
                        <p className="text-sm sm:text-base leading-relaxed text-[#52525B] max-w-xl">
                          {currentSlide.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => navigateByUrl(currentSlide.buttonLink)}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer min-h-[44px]"
                          >
                            <span>{currentSlide.buttonText || 'Shop Frames'}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateTo('shop', { category: 'All' })}
                            className="inline-flex items-center gap-2 rounded-lg border border-black/12 bg-white px-5 py-3 text-sm font-semibold text-[#111111] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer min-h-[44px]"
                          >
                            <span>Browse All Frames</span>
                          </button>
                        </div>
                      </div>
                      <div className="lg:col-span-6 relative bg-[#F7F6F5] min-h-[260px] lg:min-h-full">
                        <img
                          src={currentSlide.imageUrl}
                          alt={currentSlide.imageAlt || currentSlide.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full lg:h-full object-cover object-center"
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Slider Controls */}
              {banners.length > 1 && (
                <div className="flex items-center justify-between border-t border-black/8 bg-white px-5 py-3.5">
                  <div className="flex items-center gap-2" role="tablist" aria-label="Hero slide selector">
                    {banners.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeSlide}
                        aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                        onClick={() => setActiveSlide(idx)}
                        className={`h-2.5 rounded-full transition-all cursor-pointer ${
                          idx === activeSlide
                            ? 'w-8 bg-[#2563EB]'
                            : 'w-2.5 bg-black/15 hover:bg-black/30'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline text-xs text-[#71717A] tabular-nums mr-2">
                      0{activeSlide + 1} / 0{banners.length}
                    </span>
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Previous slide"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-white text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Next slide"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-white text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4-column Value Strip */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-start gap-3 rounded-xl border border-black/8 bg-white p-4">
              <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-[#111111]">Exclusive Sand Peter Dealer</div>
                <div className="text-xs text-[#52525B] mt-0.5">Certified authentic frames & hinge warranty</div>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-black/8 bg-white p-4">
              <Glasses className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-[#111111]">Optical Frames Only</div>
                <div className="text-xs text-[#52525B] mt-0.5">Japanese titanium & 8mm Italian acetate</div>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-black/8 bg-white p-4">
              <Truck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-[#111111]">Free Express Delivery</div>
                <div className="text-xs text-[#52525B] mt-0.5">
                  Complimentary shipping over ₹{settings.freeShippingThreshold.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-black/8 bg-white p-4">
              <Star className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-[#111111] tabular-nums">
                  {avgRating} / 5.0 Frame Rating
                </div>
                <div className="text-xs text-[#52525B] mt-0.5">
                  Trusted across {products.length} Sand Peter silhouettes
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT CATEGORIES (Soft Ice-Blue Section) */}
      <section className="bg-[#F4F8FF] border-y border-black/6 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8]">Sand Peter Frame Styles</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                Product Categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('categories')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer self-start sm:self-auto"
            >
              <span>View All Categories</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateTo('shop', { category: cat.name })}
                className="group flex items-center gap-4 rounded-xl border border-black/8 bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-[0_10px_24px_rgba(17,17,17,0.06)] cursor-pointer"
              >
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-[#F7F6F5]">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-[#1D4ED8]">{cat.frameCountLabel}</div>
                  <div className="font-display text-base font-semibold text-[#111111] group-hover:text-[#2563EB] transition-colors">
                    {cat.name}
                  </div>
                  <p className="text-xs text-[#52525B] line-clamp-2 mt-0.5">{cat.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS (Clean White Section) */}
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <BrandLogo className="h-11 sm:h-14 w-auto mb-3" />
              <p className="text-xs font-semibold text-[#1D4ED8]">Curated Sand Peter Collection</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                Featured Products
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('shop', { category: 'All' })}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer self-start sm:self-auto"
            >
              <span>View All {products.length} Frames</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {(featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6)).map(
              (product) => (
                <ProductCard key={product.id} product={product} />
              )
            )}
          </div>
        </div>
      </section>

      {/* 4. SPECIAL OFFERS & LATEST PRODUCTS */}
      {specialOffers.length > 0 && (
        <section className="bg-[#F4F8FF] border-t border-black/6 py-14 sm:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold text-[#1D4ED8]">Limited Optical Savings</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                  Special Offers
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('shop', { category: 'All' })}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer self-start sm:self-auto"
              >
                <span>Shop All Offers</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {specialOffers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. LATEST PRODUCTS */}
      <section className="bg-white border-t border-black/6 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8]">New Arrivals</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                Latest Products
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('shop', { category: 'All' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer self-start sm:self-auto"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {latestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS & STAR RATINGS */}
      <section className="bg-[#F4F8FF] border-t border-black/6 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8]">Verified Wearer Feedback</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                Customer Reviews & Ratings
              </h2>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#111111]">
              <div className="flex items-center gap-0.5" aria-label={`${avgRating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="h-4 w-4 fill-[#2563EB] text-[#2563EB]"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="font-semibold tabular-nums">{avgRating} average</span>
              <span className="text-[#52525B]">·</span>
              <span className="text-[#52525B] tabular-nums">{reviews.length} verified reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topReviews.map((review) => {
              const reviewedProduct = products.find((p) => p.id === review.productId);
              return (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-xl border border-black/8 bg-white p-6 space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5" aria-label={`${review.rating} stars`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating
                                ? 'fill-[#2563EB] text-[#2563EB]'
                                : 'text-black/15'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[#71717A] tabular-nums">{review.date}</span>
                    </div>

                    <h3 className="font-display text-base font-semibold text-[#111111]">
                      {review.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#52525B]">{review.comment}</p>
                  </div>

                  <div className="border-t border-black/6 pt-4 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-semibold text-[#111111]">{review.author}</div>
                      <div className="text-[#71717A]">{review.city} · Verified Wearer</div>
                    </div>
                    {reviewedProduct && (
                      <button
                        type="button"
                        onClick={() => navigateTo('product', { productId: reviewedProduct.id })}
                        className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer text-right"
                      >
                        {reviewedProduct.name.replace('Sand Peter ', '')}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
