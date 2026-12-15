import { ArrowLeft, Eye, Minus, Plus, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { FrameBlueprintSvg } from '../components/FrameBlueprintSvg';
import { ProductCard } from '../components/ProductCard';
import { formatINR, useStore } from '../context/StoreContext';

export function ProductDetailPage() {
  const { products, selectedProductId, navigateTo, addToCart, reviews, addReview } = useStore();

  const product = products.find((p) => p.id === selectedProductId) ?? products[0];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);

  const [reviewerName, setReviewerName] = useState('');
  const [reviewerCity, setReviewerCity] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedColorIdx(0);
    setQuantity(1);
    setImgError(false);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="bg-white min-h-[70vh] py-16 text-center">
        <p className="text-sm text-[#52525B]">Product not found.</p>
      </div>
    );
  }

  const activeImage = product.images[activeImageIdx] ?? product.images[0] ?? {
    src: '/src/assets/images/product_sp_square_optical_1797326614857.jpg',
    alt: product.name,
    label: 'Front View',
  };
  const selectedColor = product.colors[selectedColorIdx] ?? product.colors[0] ?? {
    name: 'Standard',
    hex: '#111111',
  };
  const isOutOfStock = product.stock !== undefined && product.stock <= 0;

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const displayedReviews =
    productReviews.length > 0 ? productReviews : reviews.slice(0, 3);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.primaryCategory === product.primaryCategory)
    .slice(0, 3);
  const fallbackRelated =
    relatedProducts.length >= 3
      ? relatedProducts
      : products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedColor, quantity);
    navigateTo('checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewTitle.trim() || !reviewComment.trim()) {
      setReviewError('Please enter your name, review headline, and comment.');
      return;
    }
    setReviewError('');
    setIsSubmittingReview(true);
    await addReview({
      productId: product.id,
      author: reviewerName.trim(),
      city: reviewerCity.trim() || 'India',
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
    });
    setIsSubmittingReview(false);
    setReviewerName('');
    setReviewerCity('');
    setReviewRating(5);
    setReviewTitle('');
    setReviewComment('');
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigateTo('shop')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#52525B] hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Sand Peter Frames</span>
          </button>
          <span className="text-xs font-mono text-[#71717A]">{product.sku}</span>
        </div>

        {/* Main PDP Two-Column Sticky Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Multi-Image Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-black/8 bg-[#F7F6F5]">
              {activeImage.isBlueprint ? (
                <FrameBlueprintSvg productName={product.name} specs={product.specs} />
              ) : !imgError ? (
                <img
                  src={activeImage.src}
                  alt={activeImage.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  style={{
                    filter: selectedColor.imageFilter ?? activeImage.filter,
                    transform: activeImage.flipX ? 'scaleX(-1)' : undefined,
                  }}
                  className="h-full w-full object-cover object-center transition-all duration-200"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#F4F8FF] p-8 text-center">
                  <Eye className="h-10 w-10 text-[#2563EB] mb-2" />
                  <p className="font-display text-base font-semibold text-[#111111]">
                    {product.name}
                  </p>
                </div>
              )}
            </div>

            {/* Thumbnail Selector */}
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => {
                const isSelected = idx === activeImageIdx;
                return (
                  <button
                    key={`${img.label}-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveImageIdx(idx);
                      setImgError(false);
                    }}
                    className={`overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#2563EB] ring-2 ring-[#2563EB]/25 bg-[#F4F8FF]'
                        : 'border-black/10 bg-[#F7F6F5] hover:border-black/25'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      {img.isBlueprint ? (
                        <div className="flex h-full w-full items-center justify-center bg-[#EFF6FF] text-[11px] font-mono font-medium text-[#1D4ED8] px-2 text-center">
                          {product.specs.lensWidth}-{product.specs.bridgeWidth}-{product.specs.templeLength}
                        </div>
                      ) : (
                        <img
                          src={img.src}
                          alt={img.label}
                          referrerPolicy="no-referrer"
                          style={{
                            filter: selectedColor.imageFilter ?? img.filter,
                            transform: img.flipX ? 'scaleX(-1)' : undefined,
                          }}
                          className="h-full w-full object-cover object-center"
                        />
                      )}
                    </div>
                    <div className="px-2 py-1.5 text-[11px] font-medium text-[#111111] truncate">
                      {img.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Contiguous Purchase Module & Frame Specs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3 border-b border-black/8 pb-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#1D4ED8]">
                  {product.brand} · {product.primaryCategory}
                </span>
                <span className="text-[#52525B] tabular-nums">
                  {isOutOfStock
                    ? 'Out of Stock'
                    : `${product.availability}${product.stock !== undefined ? ` (${product.stock} left)` : ''}`}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                {product.name}
              </h1>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className="h-4 w-4 fill-[#2563EB] text-[#2563EB]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-[#111111] tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <a
                  href="#customer-reviews"
                  className="text-xs text-[#52525B] hover:text-[#2563EB] underline-offset-2 hover:underline"
                >
                  {Math.max(product.reviewCount, productReviews.length)} verified reviews
                </a>
              </div>

              <div className="flex items-baseline gap-3 pt-1">
                <span className="font-display text-2xl sm:text-3xl font-bold text-[#111111] tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-sm text-[#71717A] line-through tabular-nums">
                    {formatINR(product.compareAtPrice)}
                  </span>
                )}
                <span className="text-xs text-[#52525B]">Frame only · Inclusive of taxes</span>
              </div>
            </div>

            {/* Detailed Description */}
            <p className="text-sm leading-relaxed text-[#3F3F46]">{product.description}</p>

            {/* Available Frame Colours */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#111111]">Available Frame Colour</span>
                <span className="text-[#1D4ED8] font-medium">{selectedColor.name}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color, idx) => {
                  const isActive = idx === selectedColorIdx;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer min-h-[40px] ${
                        isActive
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#111111]'
                          : 'border-black/12 bg-white text-[#52525B] hover:border-black/30'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Add to Cart CTA */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-black/15 bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 text-[#111111] hover:text-[#2563EB] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQuantity((q) =>
                        product.stock !== undefined ? Math.min(product.stock, q + 1) : q + 1
                      )
                    }
                    className="p-3 text-[#111111] hover:text-[#2563EB] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => addToCart(product, selectedColor, quantity)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:bg-black/20 disabled:cursor-not-allowed cursor-pointer min-h-[46px]"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isOutOfStock
                      ? 'Out of Stock'
                      : `Add to Cart · ${formatINR(product.price * quantity)}`}
                  </span>
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="w-full rounded-lg border border-[#2563EB] bg-white px-6 py-3 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] disabled:border-black/15 disabled:text-black/40 disabled:cursor-not-allowed cursor-pointer min-h-[44px]"
              >
                Buy Now & Proceed to Checkout
              </button>
            </div>

            {/* Frame Specifications Table */}
            <div className="rounded-xl border border-black/8 bg-[#F4F8FF] p-5 space-y-3">
              <h2 className="font-display text-sm font-semibold text-[#111111]">
                Frame Specifications
              </h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                <div>
                  <dt className="text-[#71717A]">Eye Width</dt>
                  <dd className="font-medium text-[#111111] font-mono tabular-nums">
                    {product.specs.lensWidth} mm
                  </dd>
                </div>
                <div>
                  <dt className="text-[#71717A]">Bridge Width</dt>
                  <dd className="font-medium text-[#111111] font-mono tabular-nums">
                    {product.specs.bridgeWidth} mm
                  </dd>
                </div>
                <div>
                  <dt className="text-[#71717A]">Temple Length</dt>
                  <dd className="font-medium text-[#111111] font-mono tabular-nums">
                    {product.specs.templeLength} mm
                  </dd>
                </div>
                <div>
                  <dt className="text-[#71717A]">Total Frame Width</dt>
                  <dd className="font-medium text-[#111111] font-mono tabular-nums">
                    {product.specs.frameWidth} mm ({product.specs.fit} Fit)
                  </dd>
                </div>
                <div>
                  <dt className="text-[#71717A]">Frame Material</dt>
                  <dd className="font-medium text-[#111111]">{product.specs.material}</dd>
                </div>
                <div>
                  <dt className="text-[#71717A]">Frame Weight</dt>
                  <dd className="font-medium text-[#111111] tabular-nums">
                    {product.specs.weightGrams} grams
                  </dd>
                </div>
                <div>
                  <dt className="text-[#71717A]">Hinge Hardware</dt>
                  <dd className="font-medium text-[#111111]">{product.specs.hingeType}</dd>
                </div>
                <div>
                  <dt className="text-[#71717A]">Bridge Fit</dt>
                  <dd className="font-medium text-[#111111]">{product.specs.bridgeStyle}</dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-[#52525B]">
              <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <span>1-year Sand Peter frame alignment & hinge craftsmanship warranty.</span>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Interactive Submission */}
        <section
          id="customer-reviews"
          className="mt-16 border-t border-black/8 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8]">Verified Feedback</p>
              <h2 className="font-display text-2xl font-bold text-[#111111] mt-1">
                Customer Reviews
              </h2>
            </div>

            <div className="space-y-4">
              {displayedReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-black/8 bg-white p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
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
                  <h3 className="font-display text-sm font-semibold text-[#111111]">
                    {review.title}
                  </h3>
                  <p className="text-sm text-[#52525B] leading-relaxed">{review.comment}</p>
                  <div className="text-xs text-[#71717A]">
                    <strong className="text-[#111111]">{review.author}</strong> · {review.city}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Write a Review Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl border border-black/8 bg-[#F4F8FF] p-6 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-[#111111]">
                Review {product.name}
              </h3>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#111111]">Your Rating</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} stars`}
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`h-5 w-5 transition-colors ${
                          star <= reviewRating
                            ? 'fill-[#2563EB] text-[#2563EB]'
                            : 'text-black/20'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-name" className="block text-xs font-semibold text-[#111111] mb-1">
                    Name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-black/12 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
                  />
                </div>
                <div>
                  <label htmlFor="rev-city" className="block text-xs font-semibold text-[#111111] mb-1">
                    City
                  </label>
                  <input
                    id="rev-city"
                    type="text"
                    value={reviewerCity}
                    onChange={(e) => setReviewerCity(e.target.value)}
                    placeholder="Mumbai, Delhi..."
                    className="w-full rounded-lg border border-black/12 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rev-title" className="block text-xs font-semibold text-[#111111] mb-1">
                  Review Headline
                </label>
                <input
                  id="rev-title"
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Balanced bridge fit & crisp frame finish"
                  className="w-full rounded-lg border border-black/12 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
                />
              </div>

              <div>
                <label htmlFor="rev-comment" className="block text-xs font-semibold text-[#111111] mb-1">
                  Your Review
                </label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the frame feels, fits, and looks..."
                  className="w-full rounded-lg border border-black/12 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              {reviewError && <p className="text-xs font-medium text-[#1D4ED8]">{reviewError}</p>}

              <button
                type="submit"
                disabled={isSubmittingReview}
                className="w-full rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
              >
                {isSubmittingReview ? 'Publishing...' : 'Publish Review'}
              </button>
            </form>
          </div>
        </section>

        {/* Related Frames */}
        <section className="mt-16 border-t border-black/8 pt-12">
          <h2 className="font-display text-2xl font-bold text-[#111111] mb-7">
            More Sand Peter Spectacle Frames
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {fallbackRelated.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
