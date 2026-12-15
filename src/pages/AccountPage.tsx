import { Lock, Package, Search, UserCheck } from 'lucide-react';
import React, { useState } from 'react';
import { formatINR, useStore } from '../context/StoreContext';
import { OrderRecord } from '../types/eyewear';

export function AccountPage() {
  const { orders: sessionOrders, navigateTo } = useStore();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [lookupOrders, setLookupOrders] = useState<OrderRecord[] | null>(null);
  const [customerName, setCustomerName] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || phone.replace(/\D/g, '').length < 4) {
      setError('Enter your email address and phone number used during checkout.');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        email: email.trim(),
        phone: phone.trim(),
      });
      const res = await fetch(`/api/account/orders?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not locate orders.');
        setLookupOrders(null);
      } else {
        setLookupOrders(data.orders ?? []);
        setCustomerName(data.customer?.name ?? null);
      }
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const displayedOrders = lookupOrders ?? sessionOrders;

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F4F8FF] border-b border-black/8 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#1D4ED8]">Infinity Eyewear · Customer Portal</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] mt-1">
            My Account & Orders
          </h1>
          <p className="text-sm sm:text-base text-[#52525B] mt-2 max-w-2xl">
            Track your Sand Peter spectacle frame orders and inspect your order status using the
            email and phone number from checkout.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Order Lookup Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleLookup}
              className="rounded-2xl border border-black/8 bg-[#F4F8FF] p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <UserCheck className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#111111]">
                  Find Your Order History
                </h2>
              </div>

              <div>
                <label htmlFor="acc-email" className="block text-xs font-semibold text-[#111111] mb-1">
                  Email Address *
                </label>
                <input
                  id="acc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                />
              </div>

              <div>
                <label htmlFor="acc-phone" className="block text-xs font-semibold text-[#111111] mb-1">
                  Phone Number *
                </label>
                <input
                  id="acc-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                />
              </div>

              {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{isLoading ? 'Searching...' : 'Look Up Orders'}</span>
              </button>
            </form>

            <div className="mt-5 rounded-2xl border border-black/8 bg-white p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#111111]">Store Owner Access</p>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Manage banners, spectacle frames, and orders.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('admin-login')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-xs font-semibold text-[#111111] hover:border-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap cursor-pointer min-h-[40px]"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin Login</span>
              </button>
            </div>
          </div>

          {/* Orders List */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#111111]">
                {customerName ? `Orders for ${customerName}` : 'Recent Orders'}
              </h2>
              {lookupOrders !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setLookupOrders(null);
                    setCustomerName(null);
                  }}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Clear Filter
                </button>
              )}
            </div>

            {displayedOrders.length === 0 ? (
              <div className="rounded-2xl border border-black/8 bg-white p-10 text-center space-y-3">
                <Package className="mx-auto h-9 w-9 text-[#2563EB]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-[#111111]">
                  {lookupOrders !== null
                    ? 'No orders matched those details'
                    : 'No orders placed in this browser session yet'}
                </h3>
                <p className="text-sm text-[#52525B] max-w-md mx-auto">
                  Enter your checkout email and phone number on the left to retrieve past orders,
                  or explore our Sand Peter spectacle frames.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'All' })}
                  className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer min-h-[42px]"
                >
                  Shop Spectacle Frames
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedOrders.map((order) => (
                  <article
                    key={order.orderId}
                    className="rounded-2xl border border-black/8 bg-white p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/6 pb-3">
                      <div>
                        <div className="font-display text-base font-bold text-[#111111]">
                          Order #{order.orderId}
                        </div>
                        <div className="text-xs text-[#71717A] tabular-nums">
                          {order.createdAt.slice(0, 10)} · {order.paymentMethod}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-semibold text-[#1D4ED8]">
                          Status: {order.status}
                        </span>
                        <div className="font-display text-base font-bold text-[#111111] tabular-nums">
                          {formatINR(order.total)}
                        </div>
                      </div>
                    </div>

                    <div className="divide-y divide-black/6">
                      {order.items.map((item) => (
                        <div
                          key={`${item.sku}-${item.colorName}`}
                          className="flex items-center justify-between py-2.5 text-sm"
                        >
                          <div>
                            <div className="font-medium text-[#111111]">
                              {item.name} × {item.quantity}
                            </div>
                            <div className="text-xs text-[#52525B]">{item.colorName}</div>
                          </div>
                          <div className="font-semibold text-[#111111] tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-[#52525B] border-t border-black/6 pt-3">
                      Delivery: {order.address}, {order.city}, {order.state} — {order.postalCode}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
