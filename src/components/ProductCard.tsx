import { Eye, ShoppingBag, Star, Zap } from 'lucide-react';
import { useState } from 'react';
import { formatINR, useStore } from '../context/StoreContext';
import { Product } from '../types/eyewear';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigateTo, addToCart, reviews } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [imageError, setImageError] = useState(false);

  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0] ?? {
    name: 'Standard',
    hex: '#111111',
  };
  const primaryImg = product.images[0] ?? {
    src: '/src/assets/images/product_sp_square_optical_1797326614857.jpg',
    alt: product.name,
    label: 'Front View',
  };

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const displayReviewCount =
    productReviews.length > 0
      ? Math.max(product.reviewCount, productReviews.length)
      : product.reviewCount;

  const combinedFilter = activeColor.imageFilter ?? primaryImg.filter;
  const isOutOfStock = product.stock !== undefined && product.stock <= 0;

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, activeColor, 1);
    navigateTo('checkout');
  };

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-black/8 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(17,17,17,0.07)]">
      <div>
        {/* Product Image Container (4:3 uniform ratio) */}
        <button
          type="button"
          onClick={() => navigateTo('product', { productId: product.id })}
          className="relative block w-full aspect-[4/3] overflow-hidden rounded-t-xl bg-[#F7F6F5] cursor-pointer text-left"
          aria-label={`View details for ${product.name}`}
        >
          {!imageError ? (
            <img
              src={primaryImg.src}
              alt={primaryImg.alt}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              style={{
                filter: combinedFilter,
                transform: primaryImg.flipX ? 'scaleX(-1)' : undefined,
              }}
              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EFF6FF] to-[#F5F5F4] p-6 text-center">
              <Eye className="h-8 w-8 text-[#2563EB] mb-2" aria-hidden="true" />
              <span className="font-display text-sm font-semibold text-[#111111]">
                {product.name}
              </span>
            </div>
          )}
        </button>

        {/* Card Content */}
        <div className="p-5 pb-4 space-y-2.5">
          {/* Unboxed clean metadata line */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#52525B]">
            <span className="font-medium tracking-wide text-[#1D4ED8] truncate">
              {product.brand} · {product.primaryCategory}
            </span>
            <span className="shrink-0 text-[#52525B]">
              {isOutOfStock ? 'Out of Stock' : product.availability}
            </span>
          </div>

          {/* Product Name */}
          <button
            type="button"
            onClick={() => navigateTo('product', { productId: product.id })}
            className="block text-left font-display text-base font-semibold text-[#111111] hover:text-[#2563EB] transition-colors cursor-pointer line-clamp-1"
          >
            {product.name}
          </button>

          <p className="text-xs leading-relaxed text-[#52525B] line-clamp-2 min-h-[2.25rem]">
            {product.shortDescription || product.tagline}
          </p>

          {/* Rating & Color Swatches */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5 text-xs text-[#111111]">
              <Star className="h-3.5 w-3.5 fill-[#2563EB] text-[#2563EB]" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-[#71717A] tabular-nums">({displayReviewCount})</span>
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Frame color options">
              {product.colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  aria-label={`Preview ${color.name} finish`}
                  onClick={() => setSelectedColorIdx(idx)}
                  className={`h-4 w-4 rounded-full border transition-transform cursor-pointer ${
                    idx === selectedColorIdx
                      ? 'scale-110 ring-2 ring-[#2563EB] ring-offset-1 border-black/20'
                      : 'border-black/15 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Price & Add to Cart + Buy Now Actions */}
      <div className="border-t border-black/6 px-5 py-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-base font-bold text-[#111111] tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#71717A] line-through tabular-nums">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs font-semibold text-[#1D4ED8] tabular-nums">
              Save {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}%
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product, activeColor)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] disabled:bg-black/20 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
          </button>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleBuyNow}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2563EB] bg-white px-3 py-2 text-xs font-semibold text-[#1D4ED8] transition-colors duration-150 hover:bg-[#EFF6FF] disabled:border-black/15 disabled:text-black/40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </article>
  );
}
