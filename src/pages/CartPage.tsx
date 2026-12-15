import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { formatINR, useStore } from '../context/StoreContext';

export function CartPage() {
  const {
    products,
    settings,
    cart,
    subtotal,
    shippingFee,
    totalAmount,
    updateQuantity,
    removeFromCart,
    navigateTo,
  } = useStore();

  const remainingForFreeShipping = Math.max(
    0,
    settings.freeShippingThreshold - subtotal
  );

  return (
    <div className="bg-white min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="border-b border-black/8 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8]">Infinity Eyewear Bag</p>
            <h1 className="font-display text-3xl font-bold text-[#111111] mt-1">
              Your Shopping Cart
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'All' })}
            className="text-sm font-semibold text-[#1D4ED8] hover:underline cursor-pointer self-start sm:self-auto"
          >
            Continue Shopping Frames
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl border border-black/8 bg-[#F4F8FF] py-16 px-6 text-center space-y-4">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#2563EB]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#111111]">
              Your spectacle frames bag is empty
            </h2>
            <p className="text-sm text-[#52525B] max-w-md mx-auto">
              Explore our Sand Peter collection of optical spectacle frames crafted in Italian
              acetate, Japanese beta-titanium, and rimless silhouettes.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('shop', { category: 'All' })}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer min-h-[44px]"
            >
              <span>Explore Spectacle Frames</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item, idx) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const unitPrice = product.price;
                const lineTotal = unitPrice * item.quantity;
                const imgSrc =
                  product.images[0]?.src ??
                  '/src/assets/images/product_sp_square_optical_1797326614857.jpg';

                return (
                  <article
                    key={`${item.productId}-${item.selectedColor.name}`}
                    className="flex flex-col sm:flex-row gap-5 rounded-xl border border-black/8 bg-white p-4 sm:p-5"
                  >
                    <button
                      type="button"
                      onClick={() => navigateTo('product', { productId: product.id })}
                      className="h-28 w-full sm:w-36 shrink-0 overflow-hidden rounded-lg bg-[#F7F6F5] cursor-pointer"
                    >
                      <img
                        src={imgSrc}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        style={{ filter: item.selectedColor.imageFilter ?? product.images[0]?.filter }}
                        className="h-full w-full object-cover object-center"
                      />
                    </button>

                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#1D4ED8]">
                            {product.brand} · {product.primaryCategory}
                          </div>
                          <button
                            type="button"
                            onClick={() => navigateTo('product', { productId: product.id })}
                            className="font-display text-base font-semibold text-[#111111] hover:text-[#2563EB] text-left cursor-pointer"
                          >
                            {product.name}
                          </button>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#52525B]">
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: item.selectedColor.hex }}
                              />
                              {item.selectedColor.name}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">
                              {product.specs.lensWidth}-{product.specs.bridgeWidth}-{product.specs.templeLength}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(idx)}
                          aria-label={`Remove ${product.name} from cart`}
                          className="p-2 text-[#71717A] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-4 border-t border-black/6 pt-3">
                        <div className="inline-flex items-center rounded-lg border border-black/12 bg-white">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQuantity(idx, -1)}
                            className="px-3 py-2 text-[#111111] hover:text-[#2563EB] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateQuantity(idx, 1)}
                            className="px-3 py-2 text-[#111111] hover:text-[#2563EB] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="font-display text-base font-bold text-[#111111] tabular-nums">
                            {formatINR(lineTotal)}
                          </div>
                          {item.quantity > 1 && (
                            <div className="text-xs text-[#71717A] tabular-nums">
                              {formatINR(unitPrice)} each
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Summary Sidebar */}
            <aside className="lg:col-span-4 rounded-2xl border border-black/8 bg-[#F4F8FF] p-6 space-y-5 lg:sticky lg:top-24">
              <h2 className="font-display text-lg font-bold text-[#111111]">Order Summary</h2>

              <div className="rounded-lg border border-black/8 bg-white px-4 py-3 text-xs text-[#3F3F46]">
                {remainingForFreeShipping === 0 ? (
                  <span className="font-medium text-[#1D4ED8]">
                    Your order qualifies for complimentary Express Insured Delivery.
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums">{formatINR(remainingForFreeShipping)}</strong>{' '}
                    more for complimentary Express Delivery.
                  </span>
                )}
              </div>

              <dl className="space-y-3 text-sm border-b border-black/8 pb-4">
                <div className="flex items-center justify-between">
                  <dt className="text-[#52525B]">Subtotal</dt>
                  <dd className="font-semibold text-[#111111] tabular-nums">
                    {formatINR(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#52525B]">Express Insured Shipping</dt>
                  <dd className="font-semibold text-[#111111] tabular-nums">
                    {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold text-[#111111]">Total</span>
                <span className="font-display text-xl font-bold text-[#111111] tabular-nums">
                  {formatINR(totalAmount)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigateTo('checkout')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer min-h-[46px]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
