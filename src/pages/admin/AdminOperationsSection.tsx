import {
  BarChart3,
  Eye,
  KeyRound,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { formatINR, useStore } from '../../context/StoreContext';
import { CategoryItem, CustomerRecord, OrderRecord, OrderStatus } from '../../types/eyewear';

const ORDER_STATUS_LIST: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function getStatusTextClass(status: string): string {
  switch (status) {
    case 'Delivered':
      return 'text-emerald-700';
    case 'Confirmed':
    case 'Shipped':
      return 'text-[#1D4ED8]';
    case 'Cancelled':
      return 'text-red-700';
    default:
      return 'text-amber-700';
  }
}

/* ==================== 1. MANAGE CATEGORIES ==================== */

export function AdminCategoriesSection() {
  const { adminFetch } = useAdminAuth();
  const { refreshStorefront } = useStore();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [frameCountLabel, setFrameCountLabel] = useState('Optical Frames');
  const [imageUrl, setImageUrl] = useState(
    '/src/assets/images/product_sp_square_optical_1797326614857.jpg'
  );
  const [isActive, setIsActive] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminFetch('/api/admin/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories ?? []);
      }
    } finally {
      setIsLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSubtitle('');
    setFrameCountLabel('Optical Frames');
    setImageUrl('/src/assets/images/product_sp_square_optical_1797326614857.jpg');
    setIsActive(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const url = editingId ? `/api/admin/categories/${editingId}` : '/api/admin/categories';
    const method = editingId ? 'PUT' : 'POST';

    const res = await adminFetch(url, {
      method,
      body: JSON.stringify({ name, subtitle, frameCountLabel, imageUrl, isActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || 'Could not save category.');
      return;
    }
    setMsg(editingId ? 'Category updated.' : 'Category created.');
    resetForm();
    await load();
    await refreshStorefront();
  };

  const startEdit = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSubtitle(cat.subtitle);
    setFrameCountLabel(cat.frameCountLabel);
    setImageUrl(cat.imageUrl);
    setIsActive(cat.isActive);
  };

  const handleDelete = async (id: number) => {
    const res = await adminFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMsg('Category removed.');
      await load();
      await refreshStorefront();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#111111]">Manage Categories</h2>
        <p className="text-xs text-[#52525B] mt-0.5">
          Organize Sand Peter optical spectacle frame categories displayed in navigation and filters.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-black/10 bg-white p-5 sm:p-6 space-y-4"
      >
        <h3 className="font-display text-base font-bold text-[#111111]">
          {editingId ? 'Edit Category' : 'Add New Category'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Titanium Frames"
              className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Material / Fit Subtitle Tag
            </label>
            <input
              type="text"
              value={frameCountLabel}
              onChange={(e) => setFrameCountLabel(e.target.value)}
              placeholder="12g – 16g Ultra-Light"
              className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Category Description
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Featherweight Japanese beta-titanium frames..."
              className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
            />
          </div>

          <div className="md:col-span-2">
            <ImageUploadField
              label="Category Thumbnail"
              value={imageUrl}
              onChange={setImageUrl}
            />
          </div>

          <div className="flex items-center">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span>Visible on Storefront</span>
            </label>
          </div>
        </div>

        {err && <p className="text-xs font-medium text-[#DC2626]">{err}</p>}
        {msg && <p className="text-xs font-medium text-emerald-700">{msg}</p>}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{editingId ? 'Update Category' : 'Add Category'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-black/15 px-4 py-2.5 text-sm font-medium text-[#111111] cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="rounded-xl border border-black/10 bg-white divide-y divide-black/8">
        {isLoading ? (
          <div className="p-6 text-center text-sm text-[#52525B]">Loading categories...</div>
        ) : (
          categories.map((cat) => (
            <div key={cat.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-12 w-16 rounded-lg object-cover border border-black/8 bg-[#F7F6F5]"
                />
                <div>
                  <div className="font-semibold text-sm text-[#111111]">
                    {cat.name}{' '}
                    <span
                      className={`ml-2 text-xs font-medium ${
                        cat.isActive ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      · {cat.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <div className="text-xs text-[#52525B]">{cat.subtitle || cat.frameCountLabel}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="inline-flex items-center gap-1 rounded-lg border border-black/12 px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ==================== 2. ORDER MANAGEMENT ==================== */

export function AdminOrdersSection({ onOrdersChanged }: { onOrdersChanged?: () => void }) {
  const { adminFetch } = useAdminAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [orderNotice, setOrderNotice] = useState('');

  const loadOrders = useCallback(async (showSpinner = false) => {
    if (showSpinner) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    try {
      const res = await adminFetch('/api/admin/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefresh = async () => {
    setOrderNotice('');
    await loadOrders(true);
    onOrdersChanged?.();
    setOrderNotice('Order list refreshed.');
  };

  const handleStatusChange = async (orderDbId: number | undefined, nextStatus: OrderStatus) => {
    if (!orderDbId) return;
    const res = await adminFetch(`/api/admin/orders/${orderDbId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderDbId ? data.order : o)));
      if (selectedOrder?.id === orderDbId) {
        setSelectedOrder(data.order);
      }
      onOrdersChanged?.();
    }
  };

  const handleDeleteSingleOrder = async (orderDbId: number | undefined) => {
    if (!orderDbId) return;
    const res = await adminFetch(`/api/admin/orders/${orderDbId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setOrders((prev) => prev.filter((o) => o.id !== orderDbId));
      if (selectedOrder?.id === orderDbId) {
        setSelectedOrder(null);
      }
      onOrdersChanged?.();
      setOrderNotice('Order removed.');
    }
  };

  const handleClearAllOrders = async () => {
    setIsClearing(true);
    setOrderNotice('');
    try {
      const res = await adminFetch('/api/admin/orders', { method: 'DELETE' });
      if (res.ok) {
        setOrders([]);
        setSelectedOrder(null);
        setStatusFilter('All');
        setSearch('');
        setConfirmClearAll(false);
        onOrdersChanged?.();
        setOrderNotice('All orders cleared and order management refreshed.');
      }
    } finally {
      setIsClearing(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (q && !`${o.orderId} ${o.customerName} ${o.email} ${o.phone}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111111]">Order Management</h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Inspect customer details, ordered spectacle frames, and update order fulfillment statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 bg-white px-3.5 py-2 text-xs font-semibold text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          {orders.length > 0 && !confirmClearAll && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All Orders</span>
            </button>
          )}
        </div>
      </div>

      {confirmClearAll && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs">
          <span className="font-medium text-red-900">
            Clear all {orders.length} order record(s) from Order Management? This cannot be undone.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isClearing}
              onClick={handleClearAllOrders}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              {isClearing ? 'Clearing...' : 'Confirm Clear All'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearAll(false)}
              className="rounded-lg border border-black/15 bg-white px-3 py-1.5 font-medium text-[#111111] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {orderNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {orderNotice}
        </div>
      )}

      {/* Status Filter Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', ...ORDER_STATUS_LIST].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-black/12 bg-white text-[#111111] hover:border-[#2563EB]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID or customer..."
            className="w-full rounded-lg border border-black/12 bg-white py-2 pl-9 pr-3 text-sm min-h-[40px]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-black/10 bg-white overflow-x-auto">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[#52525B]">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-10 text-center space-y-1">
            <p className="text-sm font-medium text-[#111111]">No orders in Order Management.</p>
            <p className="text-xs text-[#52525B]">
              New customer orders placed through checkout will appear here automatically.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-black/8 bg-[#F8FAFC] text-xs font-semibold text-[#52525B]">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/6">
              {filteredOrders.map((order) => (
                <tr key={order.orderId} className="hover:bg-[#F8FAFC]/80">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#111111]">
                    {order.orderId}
                    <div className="text-[11px] font-sans font-normal text-[#71717A] tabular-nums">
                      {order.createdAt.slice(0, 10)}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#111111]">{order.customerName}</div>
                    <div className="text-xs text-[#52525B]">{order.phone}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#3F3F46]">
                    <div>{order.paymentMethod}</div>
                    {order.paymentScreenshot && (
                      <span className="text-[11px] font-semibold text-emerald-700">
                        Screenshot attached
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#111111]">
                    {formatINR(order.total)}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Update status for ${order.orderId}`}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      className={`rounded-lg border border-black/12 bg-white px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${getStatusTextClass(
                        order.status
                      )}`}
                    >
                      {ORDER_STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1 rounded-lg border border-black/12 px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Inspect</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSingleOrder(order.id)}
                        aria-label={`Delete order ${order.orderId}`}
                        className="inline-flex items-center rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Inspection Panel */}
      {selectedOrder && (
        <div className="rounded-xl border border-[#2563EB]/25 bg-[#F4F8FF] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-black/8 pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#111111]">
                Order #{selectedOrder.orderId} Details
              </h3>
              <p className="text-xs text-[#52525B]">
                Status: <strong className={getStatusTextClass(selectedOrder.status)}>{selectedOrder.status}</strong> · {selectedOrder.paymentMethod}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="rounded-lg border border-black/12 bg-white p-1.5 text-[#111111] cursor-pointer"
              aria-label="Close order details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-white rounded-lg border border-black/8 p-4">
            <div>
              <div className="text-xs font-semibold text-[#71717A]">Customer</div>
              <div className="font-semibold text-[#111111] mt-1">{selectedOrder.customerName}</div>
              <div className="text-xs text-[#52525B]">{selectedOrder.email}</div>
              <div className="text-xs text-[#52525B]">{selectedOrder.phone}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#71717A]">Delivery Address</div>
              <div className="text-xs text-[#111111] mt-1">{selectedOrder.address}</div>
              <div className="text-xs text-[#52525B]">
                {selectedOrder.city}, {selectedOrder.state} — {selectedOrder.postalCode}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-black/8 bg-white divide-y divide-black/6">
            {selectedOrder.items.map((item) => (
              <div
                key={`${item.sku}-${item.colorName}`}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-medium text-[#111111]">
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
            <div className="flex items-center justify-between px-4 py-3 font-display font-bold text-[#111111]">
              <span>Order Total (incl. shipping {formatINR(selectedOrder.shipping)})</span>
              <span className="tabular-nums">{formatINR(selectedOrder.total)}</span>
            </div>
          </div>

          {selectedOrder.paymentScreenshot && (
            <div className="rounded-lg border border-black/8 bg-white p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <a
                  href={selectedOrder.paymentScreenshot}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0"
                >
                  <img
                    src={selectedOrder.paymentScreenshot}
                    alt={`Payment screenshot for ${selectedOrder.orderId}`}
                    className="h-24 w-24 rounded-lg object-cover border border-black/10 bg-[#F7F6F5]"
                  />
                </a>
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#111111]">
                    Customer Payment Screenshot
                  </div>
                  <a
                    href={selectedOrder.paymentScreenshot}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    Open Full Screenshot
                  </a>
                </div>
              </div>

              {selectedOrder.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedOrder.id, 'Confirmed')}
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                >
                  Verify & Confirm Order
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ==================== 3. CUSTOMER MANAGEMENT ==================== */

export function AdminCustomersSection() {
  const { adminFetch } = useAdminAuth();
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminFetch('/api/admin/customers')
      .then((res) => (res.ok ? res.json() : { customers: [] }))
      .then((data) => setCustomers(data.customers ?? []))
      .finally(() => setIsLoading(false));
  }, [adminFetch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.name} ${c.email} ${c.phone} ${c.city}`.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111111]">Customers</h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            View customer profiles, contact information, and complete order history.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="w-full rounded-lg border border-black/12 bg-white py-2 pl-9 pr-3 text-sm min-h-[40px]"
          />
        </div>
      </div>

      <div className="rounded-xl border border-black/10 bg-white overflow-x-auto">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[#52525B]">Loading customers...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#52525B]">No customers found.</div>
        ) : (
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-black/8 bg-[#F8FAFC] text-xs font-semibold text-[#52525B]">
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Email Address</th>
                <th className="py-3 px-4">Phone Number</th>
                <th className="py-3 px-4">City / State</th>
                <th className="py-3 px-4 text-right">Orders</th>
                <th className="py-3 px-4 text-right">Total Spend</th>
                <th className="py-3 px-4 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/6">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-[#F8FAFC]/80">
                  <td className="py-3 px-4 font-semibold text-[#111111]">{cust.name}</td>
                  <td className="py-3 px-4 text-xs text-[#3F3F46]">{cust.email}</td>
                  <td className="py-3 px-4 text-xs font-mono text-[#3F3F46]">{cust.phone}</td>
                  <td className="py-3 px-4 text-xs text-[#52525B]">
                    {cust.city}
                    {cust.state ? `, ${cust.state}` : ''}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums font-medium">{cust.orderCount}</td>
                  <td className="py-3 px-4 text-right tabular-nums font-semibold text-[#111111]">
                    {formatINR(cust.totalSpent)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(cust)}
                      className="rounded-lg border border-black/12 px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
                    >
                      View Orders
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedCustomer && (
        <div className="rounded-xl border border-[#2563EB]/25 bg-[#F4F8FF] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#111111]">
                Order History · {selectedCustomer.name}
              </h3>
              <p className="text-xs text-[#52525B]">
                {selectedCustomer.email} · {selectedCustomer.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCustomer(null)}
              className="rounded-lg border border-black/12 bg-white p-1.5 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2.5">
            {selectedCustomer.orders.length === 0 ? (
              <p className="text-xs text-[#52525B]">No orders recorded yet.</p>
            ) : (
              selectedCustomer.orders.map((o) => (
                <div
                  key={o.orderId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-black/8 bg-white px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold text-[#111111]">{o.orderId}</span>
                    <span className="mx-2 text-[#71717A]">·</span>
                    <span className="text-[#52525B]">{o.createdAt.slice(0, 10)}</span>
                    <span className="mx-2 text-[#71717A]">·</span>
                    <span>{o.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-semibold ${getStatusTextClass(o.status)}`}>
                      {o.status}
                    </span>
                    <span className="font-semibold tabular-nums text-[#111111]">
                      {formatINR(o.total)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 4. ANALYTICS ==================== */

interface DashboardMetrics {
  kpis: {
    totalProducts: number;
    totalOrders: number;
    totalRevenue: number;
    totalVisitors: number;
    totalPageViews: number;
    totalCustomers: number;
  };
  statusBreakdown: Array<{ status: string; count: number; amount: number }>;
  topProducts: Array<{
    product_id: string;
    product_name: string;
    units_sold: number;
    revenue: number;
  }>;
  recentOrders: OrderRecord[];
}

export function AdminAnalyticsSection({
  metrics,
  onVisitorsCleared,
}: {
  metrics: DashboardMetrics | null;
  onVisitorsCleared?: () => void;
}) {
  const { adminFetch } = useAdminAuth();
  const [confirmClearVisitors, setConfirmClearVisitors] = useState(false);
  const [isClearingVisitors, setIsClearingVisitors] = useState(false);
  const [visitorNotice, setVisitorNotice] = useState('');

  if (!metrics) {
    return <div className="p-6 text-sm text-[#52525B]">Loading analytics...</div>;
  }

  const handleClearVisitors = async () => {
    setIsClearingVisitors(true);
    setVisitorNotice('');
    try {
      const res = await adminFetch('/api/admin/visitors', { method: 'DELETE' });
      if (res.ok) {
        setConfirmClearVisitors(false);
        onVisitorsCleared?.();
        setVisitorNotice('Visitor statistics cleared and refreshed.');
      }
    } finally {
      setIsClearingVisitors(false);
    }
  };

  const conversionRate =
    metrics.kpis.totalVisitors > 0
      ? ((metrics.kpis.totalOrders / metrics.kpis.totalVisitors) * 100).toFixed(1)
      : '0.0';
  const avgOrderValue =
    metrics.kpis.totalOrders > 0 ? metrics.kpis.totalRevenue / metrics.kpis.totalOrders : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111111]">Store Analytics</h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Live revenue, conversion, visitor traffic, and top-performing Sand Peter spectacle frames.
          </p>
        </div>

        {metrics.kpis.totalVisitors > 0 && !confirmClearVisitors && (
          <button
            type="button"
            onClick={() => setConfirmClearVisitors(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Visitors</span>
          </button>
        )}
      </div>

      {confirmClearVisitors && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs">
          <span className="font-medium text-red-900">
            Clear all {metrics.kpis.totalVisitors} visitor record(s) and reset page visits to 0?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isClearingVisitors}
              onClick={handleClearVisitors}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              {isClearingVisitors ? 'Clearing...' : 'Confirm Clear Visitors'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearVisitors(false)}
              className="rounded-lg border border-black/15 bg-white px-3 py-1.5 font-medium text-[#111111] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {visitorNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {visitorNotice}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-black/10 bg-white p-5">
          <div className="text-xs text-[#52525B]">Total Store Visitors</div>
          <div className="font-display text-2xl font-bold text-[#111111] tabular-nums mt-1">
            {metrics.kpis.totalVisitors}
          </div>
          <div className="text-xs text-[#71717A] mt-1 tabular-nums">
            {metrics.kpis.totalPageViews} total page sessions
          </div>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-5">
          <div className="text-xs text-[#52525B]">Order Conversion Rate</div>
          <div className="font-display text-2xl font-bold text-[#1D4ED8] tabular-nums mt-1">
            {conversionRate}%
          </div>
          <div className="text-xs text-[#71717A] mt-1 tabular-nums">
            {metrics.kpis.totalOrders} orders placed
          </div>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-5">
          <div className="text-xs text-[#52525B]">Average Order Value</div>
          <div className="font-display text-2xl font-bold text-[#111111] tabular-nums mt-1">
            {formatINR(avgOrderValue)}
          </div>
          <div className="text-xs text-[#71717A] mt-1">Excluding cancelled orders</div>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-5">
          <div className="text-xs text-[#52525B]">Registered Customers</div>
          <div className="font-display text-2xl font-bold text-[#111111] tabular-nums mt-1">
            {metrics.kpis.totalCustomers}
          </div>
          <div className="text-xs text-[#71717A] mt-1">Stored in customer directory</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-black/10 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-[#111111]">
              Orders by Fulfillment Status
            </h3>
          </div>
          <div className="space-y-3">
            {ORDER_STATUS_LIST.map((st) => {
              const row = metrics.statusBreakdown.find((s) => s.status === st);
              const cnt = row?.count ?? 0;
              const pct =
                metrics.kpis.totalOrders > 0
                  ? Math.round((cnt / metrics.kpis.totalOrders) * 100)
                  : 0;
              return (
                <div key={st} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semibold ${getStatusTextClass(st)}`}>{st}</span>
                    <span className="tabular-nums text-[#3F3F46]">
                      {cnt} orders · {formatINR(row?.amount ?? 0)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#111111]">
            Top Selling Optical Frames
          </h3>
          {metrics.topProducts.length === 0 ? (
            <p className="text-xs text-[#52525B]">No product sales recorded yet.</p>
          ) : (
            <div className="divide-y divide-black/6">
              {metrics.topProducts.map((tp) => (
                <div
                  key={tp.product_id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <div className="font-medium text-[#111111]">{tp.product_name}</div>
                    <div className="text-xs text-[#71717A] tabular-nums">
                      {tp.units_sold} frames sold
                    </div>
                  </div>
                  <div className="font-semibold tabular-nums text-[#111111]">
                    {formatINR(tp.revenue)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 5. SETTINGS & PASSWORD CHANGE ==================== */

export function AdminSettingsSection() {
  const { adminFetch } = useAdminAuth();
  const { refreshStorefront } = useStore();

  const [storeName, setStoreName] = useState('INFINITY EYEWEAR');
  const [scannerEnabled, setScannerEnabled] = useState(true);
  const [scannerQrImage, setScannerQrImage] = useState('');
  const [upiEnabled, setUpiEnabled] = useState(true);
  const [codEnabled, setCodEnabled] = useState(true);
  const [upiId, setUpiId] = useState('');
  const [upiMerchantName, setUpiMerchantName] = useState('');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('2999');
  const [standardShippingFee, setStandardShippingFee] = useState('149');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  // Contact Messages Inbox
  const [messages, setMessages] = useState<
    Array<{
      id: number;
      name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      created_at: string;
    }>
  >([]);

  useEffect(() => {
    adminFetch('/api/admin/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.settings) return;
        const s = data.settings;
        setStoreName(s.store_name ?? 'INFINITY EYEWEAR');
        setScannerEnabled(s.scanner_enabled !== 'false');
        setScannerQrImage(s.scanner_qr_image ?? '');
        setUpiEnabled(s.upi_enabled !== 'false');
        setCodEnabled(s.cod_enabled !== 'false');
        setUpiId(s.upi_id ?? '');
        setUpiMerchantName(s.upi_merchant_name ?? '');
        setFreeShippingThreshold(s.free_shipping_threshold ?? '2999');
        setStandardShippingFee(s.standard_shipping_fee ?? '149');
        setPhone(s.phone ?? '');
        setEmail(s.email ?? '');
        setAddress(s.address ?? '');
      });

    adminFetch('/api/admin/messages')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.messages) setMessages(data.messages);
      });
  }, [adminFetch]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg('');
    const res = await adminFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({
        store_name: storeName,
        scanner_enabled: String(scannerEnabled),
        scanner_qr_image: scannerQrImage,
        upi_enabled: String(upiEnabled),
        cod_enabled: String(codEnabled),
        upi_id: upiId,
        upi_merchant_name: upiMerchantName,
        free_shipping_threshold: freeShippingThreshold,
        standard_shipping_fee: standardShippingFee,
        phone,
        email,
        address,
      }),
    });
    if (res.ok) {
      setSettingsMsg('Storefront & payment settings updated.');
      await refreshStorefront();
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg('');
    setPassErr('');

    if (newPassword.length < 6) {
      setPassErr('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassErr('New password confirmation does not match.');
      return;
    }

    const res = await adminFetch('/api/admin/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPassErr(data.error || 'Could not update password.');
      return;
    }

    setPassMsg('Admin password changed successfully.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-xl font-bold text-[#111111]">
          Settings & Security
        </h2>
        <p className="text-xs text-[#52525B] mt-0.5">
          Configure payment methods (Google Pay UPI & Cash on Delivery), shipping rules, and admin password.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Payment & Store Settings */}
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-7 rounded-xl border border-black/10 bg-white p-6 space-y-5"
        >
          <h3 className="font-display text-base font-bold text-[#111111]">
            Payment & Storefront Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center gap-2.5 rounded-lg border border-black/10 p-3 text-sm cursor-pointer sm:col-span-2">
              <input
                type="checkbox"
                checked={scannerEnabled}
                onChange={(e) => setScannerEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span className="font-medium text-[#111111]">
                Enable Payment QR Scanner Option (Checkout)
              </span>
            </label>

            <label className="flex items-center gap-2.5 rounded-lg border border-black/10 p-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={upiEnabled}
                onChange={(e) => setUpiEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span className="font-medium text-[#111111]">Enable Google Pay / UPI</span>
            </label>

            <label className="flex items-center gap-2.5 rounded-lg border border-black/10 p-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={codEnabled}
                onChange={(e) => setCodEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span className="font-medium text-[#111111]">Enable Cash on Delivery</span>
            </label>

            <div className="sm:col-span-2 space-y-2">
              <ImageUploadField
                label="Custom Payment QR Scanner Image (Optional — uses auto-generated UPI QR if empty)"
                value={scannerQrImage}
                onChange={setScannerQrImage}
              />
              {scannerQrImage && (
                <button
                  type="button"
                  onClick={() => setScannerQrImage('')}
                  className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  Remove Custom Scanner Image
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Merchant UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                UPI Merchant Name
              </label>
              <input
                type="text"
                value={upiMerchantName}
                onChange={(e) => setUpiMerchantName(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Free Shipping Above (INR)
              </label>
              <input
                type="number"
                value={freeShippingThreshold}
                onChange={(e) => setFreeShippingThreshold(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm tabular-nums min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Standard Shipping Fee (INR)
              </label>
              <input
                type="number"
                value={standardShippingFee}
                onChange={(e) => setStandardShippingFee(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm tabular-nums min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Support Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Support Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Business Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
              />
            </div>
          </div>

          {settingsMsg && (
            <p className="text-xs font-medium text-emerald-700">{settingsMsg}</p>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Settings</span>
          </button>
        </form>

        {/* Change Admin Password */}
        <form
          onSubmit={handlePasswordChange}
          className="lg:col-span-5 rounded-xl border border-black/10 bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-[#111111]">
              Change Admin Password
            </h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Current Password *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              New Password *
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Confirm New Password *
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm min-h-[42px]"
            />
          </div>

          {passErr && <p className="text-xs font-medium text-[#DC2626]">{passErr}</p>}
          {passMsg && <p className="text-xs font-medium text-emerald-700">{passMsg}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Contact Messages Inbox */}
      <div className="rounded-xl border border-black/10 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-[#111111]">
            Customer Contact Inquiries ({messages.length})
          </h3>
        </div>
        {messages.length === 0 ? (
          <p className="text-xs text-[#52525B]">No contact form messages submitted yet.</p>
        ) : (
          <div className="divide-y divide-black/6">
            {messages.map((m) => (
              <div key={m.id} className="py-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#111111]">
                    {m.name} · {m.subject}
                  </span>
                  <span className="text-[#71717A] tabular-nums">{m.created_at.slice(0, 10)}</span>
                </div>
                <p className="text-sm text-[#3F3F46]">{m.message}</p>
                <div className="text-xs text-[#52525B]">
                  {m.email} · {m.phone}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
