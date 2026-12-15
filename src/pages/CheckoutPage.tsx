import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Lock,
  QrCode,
  ScanLine,
  ShoppingBag,
  Upload,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { UpiQrCode } from '../components/UpiQrCode';
import { formatINR, useStore } from '../context/StoreContext';
import { PaymentMethod } from '../types/eyewear';

export function CheckoutPage() {
  const {
    products,
    settings,
    cart,
    subtotal,
    shippingFee,
    totalAmount,
    lastOrder,
    placeOrder,
    uploadPaymentScreenshot,
    navigateTo,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(() =>
    settings.scannerEnabled
      ? 'Payment QR Scanner'
      : settings.upiEnabled
        ? 'Google Pay / UPI'
        : 'Cash on Delivery'
  );
  const [paymentScreenshot, setPaymentScreenshot] = useState('');
  const [isUploadingScreenshot, setIsUploadingScreenshot] = useState(false);
  const [screenshotError, setScreenshotError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const isValid =
      (paymentMethod === 'Payment QR Scanner' && settings.scannerEnabled) ||
      (paymentMethod === 'Google Pay / UPI' && settings.upiEnabled) ||
      (paymentMethod === 'Cash on Delivery' && settings.codEnabled);
    if (!isValid) {
      if (settings.scannerEnabled) setPaymentMethod('Payment QR Scanner');
      else if (settings.upiEnabled) setPaymentMethod('Google Pay / UPI');
      else if (settings.codEnabled) setPaymentMethod('Cash on Delivery');
    }
  }, [settings.scannerEnabled, settings.upiEnabled, settings.codEnabled, paymentMethod]);

  const draftOrderRef = useMemo(
    () => `SP-${Math.floor(100000 + (subtotal % 899999))}`,
    [subtotal]
  );

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !customerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !postalCode.trim()
    ) {
      setFormError('Please complete all required customer and delivery address fields.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit phone number.');
      return;
    }

    const needsScreenshot = paymentMethod !== 'Cash on Delivery';
    if (needsScreenshot && !paymentScreenshot) {
      setFormError('Please pay and upload your payment screenshot before confirming your order.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      await placeOrder({
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        state: stateName.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
        paymentScreenshot: needsScreenshot ? paymentScreenshot : undefined,
      });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to place your order. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleScreenshotFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotError('');
    setFormError('');
    setIsUploadingScreenshot(true);
    try {
      const uploadedUrl = await uploadPaymentScreenshot(file);
      setPaymentScreenshot(uploadedUrl);
    } catch (error) {
      setScreenshotError(
        error instanceof Error ? error.message : 'Failed to upload payment screenshot.'
      );
    } finally {
      setIsUploadingScreenshot(false);
      e.target.value = '';
    }
  };

  if (lastOrder) {
    return (
      <div className="bg-white min-h-[75vh] py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-black/10 bg-[#F4F8FF] p-6 sm:p-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/8 pb-5">
              <BrandLogo className="h-9 sm:h-11 w-auto" />
              <span className="text-xs font-semibold text-[#1D4ED8]">
                Official Order Receipt · {lastOrder.status}
              </span>
            </div>

            <div className="flex items-start gap-4">
              <CheckCircle2 className="h-9 w-9 text-[#2563EB] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#1D4ED8]">
                  Order Confirmed · {lastOrder.paymentMethod}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                  Order #{lastOrder.orderId} Placed
                </h1>
                <p className="text-sm text-[#52525B] mt-1">
                  Thank you, {lastOrder.customerName}. Your Sand Peter spectacle frames order has
                  been recorded in our system for{' '}
                  <strong className="text-[#111111]">{lastOrder.email}</strong>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-black/8 bg-white p-5 text-sm">
              <div>
                <div className="text-xs font-semibold text-[#71717A]">Delivery Recipient</div>
                <div className="font-semibold text-[#111111] mt-1">{lastOrder.customerName}</div>
                <div className="text-[#52525B]">{lastOrder.phone}</div>
                <div className="text-[#52525B]">{lastOrder.email}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#71717A]">Shipping Address</div>
                <div className="text-[#111111] mt-1">{lastOrder.address}</div>
                <div className="text-[#52525B]">
                  {lastOrder.city}, {lastOrder.state} — {lastOrder.postalCode}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-black/8 bg-white p-5 space-y-3">
              <h2 className="font-display text-sm font-semibold text-[#111111]">
                Ordered Spectacle Frames Summary
              </h2>
              <div className="divide-y divide-black/6">
                {lastOrder.items.map((item) => (
                  <div
                    key={`${item.sku}-${item.colorName}`}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-[#111111]">
                        {item.name} × {item.quantity}
                      </div>
                      <div className="text-xs text-[#52525B]">
                        {item.colorName} · {item.sku}
                      </div>
                    </div>
                    <div className="font-semibold text-[#111111] tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-black/8 pt-3 flex items-center justify-between font-display text-base font-bold text-[#111111]">
                <span>
                  {lastOrder.paymentMethod === 'Cash on Delivery'
                    ? 'Total Payable on Delivery'
                    : 'Total Paid via UPI / Scanner'}
                </span>
                <span className="tabular-nums">{formatINR(lastOrder.total)}</span>
              </div>
              {lastOrder.paymentScreenshot && (
                <div className="border-t border-black/8 pt-3 flex items-center gap-3 text-xs text-[#52525B]">
                  <img
                    src={lastOrder.paymentScreenshot}
                    alt="Uploaded payment confirmation screenshot"
                    className="h-14 w-14 rounded-lg object-cover border border-black/10 bg-[#F7F6F5]"
                  />
                  <div>
                    <div className="font-semibold text-[#111111]">Payment Screenshot Attached</div>
                    <div>Submitted with order #{lastOrder.orderId} for verification.</div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateTo('account')}
                className="rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer min-h-[44px]"
              >
                View Order in My Account
              </button>
              <button
                type="button"
                onClick={() => navigateTo('shop', { category: 'All' })}
                className="rounded-lg border border-black/12 bg-white px-6 py-3 text-sm font-semibold text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer min-h-[44px]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-white min-h-[75vh] py-16">
        <div className="mx-auto max-w-xl px-4 text-center space-y-4">
          <div className="flex justify-center pb-2">
            <BrandLogo className="h-10 sm:h-12 w-auto" />
          </div>
          <ShoppingBag className="mx-auto h-10 w-10 text-[#2563EB]" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-[#111111]">
            Your cart is empty
          </h1>
          <p className="text-sm text-[#52525B]">
            Select your preferred Sand Peter optical spectacle frames before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'All' })}
            className="rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer min-h-[44px]"
          >
            Browse Spectacle Frames
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/8 pb-6">
          <div>
            <button
              type="button"
              onClick={() => navigateTo('cart')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Cart</span>
            </button>
            <h1 className="font-display text-3xl font-bold text-[#111111]">
              Secure Checkout
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:justify-end">
            <BrandLogo className="h-9 sm:h-11 w-auto" />
            <div className="flex items-center gap-1.5 text-xs text-[#52525B] sm:border-l sm:border-black/10 sm:pl-4">
              <Lock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>Encrypted Order Checkout</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleCheckoutSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          {/* Left Column: Customer Delivery Details + Configurable Payment Options */}
          <div className="lg:col-span-7 space-y-8">
            <section className="rounded-2xl border border-black/8 bg-white p-6 sm:p-7 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#111111]">
                01. Customer & Delivery Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    Customer Name *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name for delivery"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    Full Delivery Address *
                  </label>
                  <textarea
                    id="checkout-address"
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat No., Building, Street, Landmark"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai, Bengaluru, Delhi..."
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-state"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    State *
                  </label>
                  <input
                    id="checkout-state"
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Maharashtra, Karnataka..."
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-pin"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    PIN Code *
                  </label>
                  <input
                    id="checkout-pin"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="400050"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Configurable Payment Method (Google Pay UPI QR + Cash on Delivery) */}
            <section className="rounded-2xl border border-black/8 bg-white p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#111111]">
                  02. Payment Method
                </h2>
                <p className="text-xs text-[#52525B] mt-1">
                  Choose from enabled checkout payment methods configured for Infinity Eyewear.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {settings.scannerEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Payment QR Scanner')}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      paymentMethod === 'Payment QR Scanner'
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#111111]'
                        : 'border-black/12 bg-white text-[#52525B] hover:border-[#2563EB]/50'
                    }`}
                  >
                    <ScanLine className="h-5 w-5 text-[#2563EB] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-semibold text-[#111111]">Payment Scanner</div>
                      <div className="text-xs text-[#52525B]">Scan QR via any UPI app</div>
                    </div>
                  </button>
                )}

                {settings.upiEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Google Pay / UPI')}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      paymentMethod === 'Google Pay / UPI'
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#111111]'
                        : 'border-black/12 bg-white text-[#52525B] hover:border-[#2563EB]/50'
                    }`}
                  >
                    <QrCode className="h-5 w-5 text-[#2563EB] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-semibold text-[#111111]">Google Pay / UPI</div>
                      <div className="text-xs text-[#52525B]">Instant UPI app link</div>
                    </div>
                  </button>
                )}

                {settings.codEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Cash on Delivery')}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      paymentMethod === 'Cash on Delivery'
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#111111]'
                        : 'border-black/12 bg-white text-[#52525B] hover:border-[#2563EB]/50'
                    }`}
                  >
                    <Banknote className="h-5 w-5 text-[#2563EB] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-semibold text-[#111111]">Cash on Delivery</div>
                      <div className="text-xs text-[#52525B]">Pay upon frame delivery</div>
                    </div>
                  </button>
                )}
              </div>

              {((paymentMethod === 'Payment QR Scanner' && settings.scannerEnabled) ||
                (paymentMethod === 'Google Pay / UPI' && settings.upiEnabled)) && (
                <>
                  <UpiQrCode
                    amount={totalAmount}
                    orderRef={draftOrderRef}
                    mode={paymentMethod === 'Payment QR Scanner' ? 'scanner' : 'upi'}
                  />

                  {/* Step 2: Upload Payment Screenshot */}
                  <div className="rounded-xl border border-black/10 bg-[#F4F8FF] p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#1D4ED8]">
                          Step 2 · Payment Proof
                        </p>
                        <h3 className="font-display text-sm font-bold text-[#111111]">
                          Upload Payment Screenshot *
                        </h3>
                      </div>
                      {paymentScreenshot && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Screenshot Uploaded</span>
                        </span>
                      )}
                    </div>

                    {paymentScreenshot ? (
                      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-black/10 bg-white p-3.5">
                        <img
                          src={paymentScreenshot}
                          alt="Uploaded payment screenshot preview"
                          className="h-20 w-20 rounded-lg object-cover border border-black/10 bg-[#F7F6F5]"
                        />
                        <div className="flex-1 min-w-[160px] space-y-1">
                          <p className="text-xs font-semibold text-[#111111]">
                            Payment screenshot attached
                          </p>
                          <p className="text-xs text-[#52525B]">
                            Ready to confirm your order for {formatINR(totalAmount)}.
                          </p>
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer pt-1">
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {isUploadingScreenshot ? 'Uploading...' : 'Replace Screenshot'}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={isUploadingScreenshot}
                              onChange={handleScreenshotFileChange}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#2563EB]/35 bg-white px-4 py-6 text-center cursor-pointer hover:border-[#2563EB] transition-colors">
                        <Upload className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
                        <div className="text-xs sm:text-sm font-semibold text-[#111111]">
                          {isUploadingScreenshot
                            ? 'Uploading screenshot...'
                            : 'Click to Upload Payment Screenshot (JPG, PNG, WebP)'}
                        </div>
                        <p className="text-xs text-[#52525B]">
                          After completing payment of {formatINR(totalAmount)}, upload your
                          payment screenshot to unlock Confirm Order.
                        </p>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={isUploadingScreenshot}
                          onChange={handleScreenshotFileChange}
                          className="sr-only"
                        />
                      </label>
                    )}

                    {screenshotError && (
                      <p role="alert" className="text-xs font-medium text-[#DC2626]">
                        {screenshotError}
                      </p>
                    )}
                  </div>
                </>
              )}

              {paymentMethod === 'Cash on Delivery' && settings.codEnabled && (
                <div className="rounded-xl border border-black/10 bg-[#F4F8FF] p-4 text-sm text-[#3F3F46]">
                  Pay <strong className="text-[#111111] tabular-nums">{formatINR(totalAmount)}</strong>{' '}
                  in cash or UPI directly to the courier when your Sand Peter frames arrive at your
                  doorstep.
                </div>
              )}

              {formError && (
                <p role="alert" className="text-sm font-medium text-[#DC2626]">
                  {formError}
                </p>
              )}

              {paymentMethod !== 'Cash on Delivery' && !paymentScreenshot ? (
                <div className="rounded-xl border border-black/10 bg-slate-50 px-5 py-4 text-center text-xs sm:text-sm font-medium text-[#52525B]">
                  Pay via QR / UPI and upload your payment screenshot above to unlock the{' '}
                  <strong className="text-[#111111]">Confirm Order</strong> button.
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingScreenshot}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-4 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer min-h-[48px]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? 'Confirming Order...'
                      : paymentMethod === 'Cash on Delivery'
                        ? `Confirm COD Order · ${formatINR(totalAmount)}`
                        : `Confirm Order · ${formatINR(totalAmount)}`}
                  </span>
                </button>
              )}
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="lg:col-span-5 rounded-2xl border border-black/8 bg-[#F4F8FF] p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} frames)
            </h2>

            <div className="divide-y divide-black/8 max-h-96 overflow-y-auto pr-1">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const imgSrc =
                  product.images[0]?.src ??
                  '/src/assets/images/product_sp_square_optical_1797326614857.jpg';
                return (
                  <div
                    key={`${item.productId}-${item.selectedColor.name}`}
                    className="flex items-center gap-3.5 py-3.5"
                  >
                    <div className="h-14 w-18 shrink-0 overflow-hidden rounded-lg bg-[#F7F6F5] border border-black/6">
                      <img
                        src={imgSrc}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#111111] truncate">
                        {product.name}
                      </div>
                      <div className="text-xs text-[#52525B] truncate">
                        {item.selectedColor.name} · Qty {item.quantity}
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-[#111111] tabular-nums shrink-0">
                      {formatINR(product.price * item.quantity)}
                    </div>
                  </div>
                );
              })}
            </div>

            <dl className="space-y-2.5 border-t border-black/8 pt-4 text-sm">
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
              <div className="flex items-center justify-between border-t border-black/8 pt-3 font-display text-base font-bold text-[#111111]">
                <dt>Total Payable</dt>
                <dd className="text-xl tabular-nums">{formatINR(totalAmount)}</dd>
              </div>
            </dl>
          </aside>
        </form>
      </div>
    </div>
  );
}
