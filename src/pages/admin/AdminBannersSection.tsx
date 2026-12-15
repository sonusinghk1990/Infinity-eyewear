import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useStore } from '../../context/StoreContext';
import { BannerItem } from '../../types/eyewear';

interface BannerFormState {
  title: string;
  description: string;
  kicker: string;
  buttonText: string;
  buttonLink: string;
  imageUrl: string;
  layout: 'overlay' | 'split';
  isActive: boolean;
}

const EMPTY_FORM: BannerFormState = {
  title: '',
  description: '',
  kicker: 'SAND PETER · SIGNATURE OPTICAL FRAMES',
  buttonText: 'Shop Spectacle Frames',
  buttonLink: '/shop',
  imageUrl: '/src/assets/images/hero_optical_spectacles_1797327814872.jpg',
  layout: 'overlay',
  isActive: true,
};

export function AdminBannersSection() {
  const { adminFetch } = useAdminAuth();
  const { refreshStorefront } = useStore();

  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<BannerFormState>(EMPTY_FORM);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadBanners = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminFetch('/api/admin/banners');
      if (res.ok) {
        const data = await res.json();
        setBanners(data.banners ?? []);
      }
    } finally {
      setIsLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadBanners();
  }, [loadBanners]);

  const startNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setErrorMsg('');
    setStatusMsg('');
  };

  const startEdit = (banner: BannerItem) => {
    setEditingId(banner.id);
    setForm({
      title: banner.title,
      description: banner.description,
      kicker: banner.kicker,
      buttonText: banner.buttonText,
      buttonLink: banner.buttonLink,
      imageUrl: banner.imageUrl,
      layout: banner.layout,
      isActive: banner.isActive,
    });
    setShowForm(true);
    setErrorMsg('');
    setStatusMsg('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    const url = editingId ? `/api/admin/banners/${editingId}` : '/api/admin/banners';
    const method = editingId ? 'PUT' : 'POST';

    const res = await adminFetch(url, {
      method,
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || 'Could not save banner.');
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setStatusMsg(editingId ? 'Banner updated and published to storefront.' : 'New banner added.');
    await loadBanners();
    await refreshStorefront();
  };

  const handleReorder = async (id: number, direction: 'up' | 'down') => {
    const res = await adminFetch('/api/admin/banners/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ id, direction }),
    });
    if (res.ok) {
      const data = await res.json();
      setBanners(data.banners ?? []);
      await refreshStorefront();
    }
  };

  const handleDelete = async (id: number) => {
    const res = await adminFetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setStatusMsg('Banner deleted.');
      await loadBanners();
      await refreshStorefront();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111111]">Manage Homepage Banners</h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Add, edit, reorder, or toggle homepage hero slider banners. Changes reflect immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer min-h-[40px]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Banner</span>
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {statusMsg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-black/10 bg-white p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-black/8 pb-3">
            <h3 className="font-display text-base font-bold text-[#111111]">
              {editingId ? 'Edit Banner' : 'Create Homepage Banner'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-medium text-[#52525B] hover:text-[#111111] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <ImageUploadField
                label="Banner Image *"
                value={form.imageUrl}
                onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
                helperText="Upload a crisp 16:9 optical spectacle frame photograph or paste a local image path."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Banner Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Precision Spectacle Frames Crafted for Everyday Poise"
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Top Label / Kicker
              </label>
              <input
                type="text"
                value={form.kicker}
                onChange={(e) => setForm((f) => ({ ...f, kicker: e.target.value }))}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Banner Description *
              </label>
              <textarea
                rows={2}
                required
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Button Text
              </label>
              <input
                type="text"
                value={form.buttonText}
                onChange={(e) => setForm((f) => ({ ...f, buttonText: e.target.value }))}
                placeholder="Shop Spectacle Frames"
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Optional Button Link
              </label>
              <input
                type="text"
                value={form.buttonLink}
                onChange={(e) => setForm((f) => ({ ...f, buttonLink: e.target.value }))}
                placeholder="/shop or /shop?category=Titanium%20Frames"
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Slide Layout
              </label>
              <select
                value={form.layout}
                onChange={(e) =>
                  setForm((f) => ({ ...f, layout: e.target.value === 'split' ? 'split' : 'overlay' }))
                }
                className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
              >
                <option value="overlay">Full-Width Dark Gradient Overlay</option>
                <option value="split">Two-Column Split Showcase</option>
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#111111] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                <span>Active on Storefront Slider</span>
              </label>
            </div>
          </div>

          {errorMsg && <p className="text-xs font-medium text-[#DC2626]">{errorMsg}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              {editingId ? 'Update Banner' : 'Save Banner'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-black/15 px-4 py-2.5 text-sm font-medium text-[#111111] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Banners List */}
      <div className="rounded-xl border border-black/10 bg-white overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[#52525B]">Loading banners...</div>
        ) : banners.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#52525B]">
            No banners created yet. Add your first homepage hero banner above.
          </div>
        ) : (
          <div className="divide-y divide-black/8">
            {banners.map((banner, idx) => (
              <div
                key={banner.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    referrerPolicy="no-referrer"
                    className="h-20 w-32 shrink-0 rounded-lg object-cover border border-black/10 bg-[#F7F6F5]"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-[#71717A] tabular-nums">#{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          banner.isActive ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {banner.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#71717A] capitalize">{banner.layout}</span>
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#111111]">
                      {banner.title}
                    </h3>
                    <p className="text-xs text-[#52525B] line-clamp-2 max-w-xl">
                      {banner.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorder(banner.id, 'up')}
                    title="Move banner up"
                    className="rounded-lg border border-black/12 p-2 text-[#111111] hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === banners.length - 1}
                    onClick={() => handleReorder(banner.id, 'down')}
                    title="Move banner down"
                    className="rounded-lg border border-black/12 p-2 text-[#111111] hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(banner)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 px-3 py-2 text-xs font-medium text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(banner.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
