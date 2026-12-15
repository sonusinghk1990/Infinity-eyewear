import {
  BarChart3,
  ExternalLink,
  FolderTree,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusSquare,
  Settings,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { formatINR, useStore } from '../../context/StoreContext';
import { CategoryItem, OrderRecord, Product } from '../../types/eyewear';
import { AdminBannersSection } from './AdminBannersSection';
import {
  AdminAnalyticsSection,
  AdminCategoriesSection,
  AdminCustomersSection,
  AdminOrdersSection,
  AdminSettingsSection,
} from './AdminOperationsSection';
import { AdminAllProductsSection, AdminProductForm } from './AdminProductsSection';

type AdminTab =
  | 'dashboard'
  | 'banners'
  | 'add-product'
  | 'all-products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'analytics'
  | 'settings';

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

export function AdminDashboardPage() {
  const { isAuthenticated, admin, adminFetch, logout } = useAdminAuth();
  const { navigateTo } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [adminCategories, setAdminCategories] = useState<CategoryItem[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [bannerAlert, setBannerAlert] = useState('');

  // Protect admin route: redirect unauthorized users immediately to /admin/login
  useEffect(() => {
    if (!isAuthenticated) {
      navigateTo('admin-login');
    }
  }, [isAuthenticated, navigateTo]);

  const loadDashboard = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [dashRes, catRes] = await Promise.all([
        adminFetch('/api/admin/dashboard'),
        adminFetch('/api/admin/categories'),
      ]);
      if (dashRes.ok) {
        setMetrics(await dashRes.json());
      }
      if (catRes.ok) {
        const cData = await catRes.json();
        setAdminCategories(cData.categories ?? []);
      }
    } catch {
      // Auth check handles 401
    }
  }, [isAuthenticated, adminFetch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, activeTab]);

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigateTo('admin-login');
  };

  const menuItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'banners', label: 'Manage Banners', icon: Images },
    { id: 'add-product', label: 'Add Products', icon: PlusSquare },
    { id: 'all-products', label: 'All Products', icon: Package },
    { id: 'categories', label: 'Manage Categories', icon: FolderTree },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelectTab = (tab: AdminTab) => {
    if (tab === 'add-product') {
      setEditingProduct(null);
    }
    setBannerAlert('');
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const activeMenuLabel = menuItems.find((m) => m.id === activeTab)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Dark Sidebar (#0F172A) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0F172A] text-slate-100 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
            <div className="rounded-lg bg-white px-2.5 py-1.5">
              <BrandLogo className="h-7 w-auto" />
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white p-1"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Admin sidebar navigation" className="p-3 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <div className="px-3.5 py-2 text-xs text-slate-400">
            Signed in as <strong className="text-slate-200">{admin?.username}</strong>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-red-300 hover:bg-red-950/50 hover:text-red-200 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-black/8 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden rounded-lg border border-black/10 p-2 text-[#111111]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-xs sm:text-sm text-[#52525B]">
              <span>Admin</span>
              <span className="mx-2">/</span>
              <strong className="text-[#111111] font-semibold">{activeMenuLabel}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 bg-white px-3.5 py-2 text-xs font-semibold text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer whitespace-nowrap"
          >
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {bannerAlert && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              {bannerAlert}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#111111]">
                  Dashboard Overview
                </h1>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Live summary of Infinity Eyewear catalog, orders, revenue, and visitor traffic.
                </p>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="rounded-xl border border-black/10 bg-white p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-[#52525B]">
                    <span>Total Products</span>
                    <Package className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  </div>
                  <div className="font-display text-3xl font-bold text-[#111111] tabular-nums">
                    {metrics?.kpis.totalProducts ?? '—'}
                  </div>
                  <div className="text-xs text-[#71717A]">Sand Peter optical frames</div>
                </div>

                <div className="rounded-xl border border-black/10 bg-white p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-[#52525B]">
                    <span>Total Orders</span>
                    <ShoppingCart className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  </div>
                  <div className="font-display text-3xl font-bold text-[#111111] tabular-nums">
                    {metrics?.kpis.totalOrders ?? '—'}
                  </div>
                  <div className="text-xs text-[#71717A]">Across UPI & Cash on Delivery</div>
                </div>

                <div className="rounded-xl border border-black/10 bg-white p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-[#52525B]">
                    <span>Total Revenue</span>
                    <BarChart3 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  </div>
                  <div className="font-display text-3xl font-bold text-[#111111] tabular-nums">
                    {metrics ? formatINR(metrics.kpis.totalRevenue) : '—'}
                  </div>
                  <div className="text-xs text-[#71717A]">Net confirmed & pending orders</div>
                </div>

                <div className="rounded-xl border border-black/10 bg-white p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-[#52525B]">
                    <span>Total Visitors</span>
                    <Users className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  </div>
                  <div className="font-display text-3xl font-bold text-[#111111] tabular-nums">
                    {metrics?.kpis.totalVisitors ?? '—'}
                  </div>
                  <div className="text-xs text-[#71717A] tabular-nums">
                    {metrics?.kpis.totalPageViews ?? 0} page visits recorded
                  </div>
                </div>
              </div>

              {/* Recent Orders & Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 rounded-xl border border-black/10 bg-white overflow-hidden">
                  <div className="flex items-center justify-between border-b border-black/8 px-5 py-4">
                    <h2 className="font-display text-base font-bold text-[#111111]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('orders')}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Manage All Orders
                    </button>
                  </div>
                  <div className="divide-y divide-black/6">
                    {(metrics?.recentOrders ?? []).length === 0 ? (
                      <div className="px-5 py-8 text-center text-xs text-[#52525B]">
                        No orders placed yet. New checkout orders will appear here automatically.
                      </div>
                    ) : (
                      (metrics?.recentOrders ?? []).map((order) => (
                        <div
                          key={order.orderId}
                          className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm"
                        >
                          <div>
                            <div className="font-semibold text-[#111111]">
                              {order.customerName}{' '}
                              <span className="font-mono text-xs text-[#71717A]">
                                ({order.orderId})
                              </span>
                            </div>
                            <div className="text-xs text-[#52525B]">
                              {order.items.length} frame(s) · {order.paymentMethod}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold tabular-nums text-[#111111]">
                              {formatINR(order.total)}
                            </div>
                            <div className="text-xs font-medium text-[#1D4ED8]">{order.status}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="lg:col-span-4 rounded-xl border border-black/10 bg-white p-5 space-y-3">
                  <h2 className="font-display text-base font-bold text-[#111111]">
                    Quick Actions
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('add-product')}
                    className="w-full rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer text-left"
                  >
                    + Add New Sand Peter Frame
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('banners')}
                    className="w-full rounded-lg border border-black/12 bg-white px-4 py-2.5 text-sm font-medium text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer text-left"
                  >
                    Manage Homepage Banners
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('orders')}
                    className="w-full rounded-lg border border-black/12 bg-white px-4 py-2.5 text-sm font-medium text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer text-left"
                  >
                    Review & Update Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('settings')}
                    className="w-full rounded-lg border border-black/12 bg-white px-4 py-2.5 text-sm font-medium text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer text-left"
                  >
                    Payment & Password Settings
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'banners' && <AdminBannersSection />}

          {activeTab === 'add-product' && (
            <AdminProductForm
              editingProduct={editingProduct}
              categories={adminCategories}
              onSaved={(msg) => {
                setEditingProduct(null);
                setBannerAlert(msg);
                setActiveTab('all-products');
              }}
              onCancel={() => {
                setEditingProduct(null);
                setActiveTab('all-products');
              }}
              onDeleted={() => {
                setEditingProduct(null);
                setBannerAlert('Product deleted from catalog.');
                setActiveTab('all-products');
              }}
            />
          )}

          {activeTab === 'all-products' && (
            <AdminAllProductsSection
              onEditProduct={(product) => {
                setEditingProduct(product);
                setBannerAlert('');
                setActiveTab('add-product');
              }}
              onAddNew={() => {
                setEditingProduct(null);
                setBannerAlert('');
                setActiveTab('add-product');
              }}
            />
          )}

          {activeTab === 'categories' && <AdminCategoriesSection />}
          {activeTab === 'orders' && <AdminOrdersSection onOrdersChanged={loadDashboard} />}
          {activeTab === 'customers' && <AdminCustomersSection />}
          {activeTab === 'analytics' && (
            <AdminAnalyticsSection metrics={metrics} onVisitorsCleared={loadDashboard} />
          )}
          {activeTab === 'settings' && <AdminSettingsSection />}
        </main>
      </div>
    </div>
  );
}
