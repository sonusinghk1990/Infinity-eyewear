import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { formatINR, useStore } from '../../context/StoreContext';
import { CategoryItem, Product } from '../../types/eyewear';

interface ProductFormProps {
  editingProduct: Product | null;
  categories: CategoryItem[];
  onSaved: (message: string) => void;
  onCancel: () => void;
  onDeleted: () => void;
}

export function AdminProductForm({
  editingProduct,
  categories,
  onSaved,
  onCancel,
  onDeleted,
}: ProductFormProps) {
  const { adminFetch } = useAdminAuth();
  const { refreshStorefront } = useStore();

  const defaultCat = categories[0]?.name ?? "Men's Frames";

  const [name, setName] = useState(editingProduct?.name ?? '');
  const [sku, setSku] = useState(editingProduct?.sku ?? '');
  const [shortDescription, setShortDescription] = useState(
    editingProduct?.shortDescription ?? editingProduct?.tagline ?? ''
  );
  const [description, setDescription] = useState(editingProduct?.description ?? '');
  const [price, setPrice] = useState(
    String(editingProduct?.regularPrice ?? editingProduct?.price ?? '')
  );
  const [discountPrice, setDiscountPrice] = useState(
    editingProduct?.discountPrice ? String(editingProduct.discountPrice) : ''
  );
  const [primaryCategory, setPrimaryCategory] = useState(
    editingProduct?.primaryCategory ?? defaultCat
  );
  const [stock, setStock] = useState(String(editingProduct?.stock ?? 15));
  const [featured, setFeatured] = useState(Boolean(editingProduct?.featured));
  const [status, setStatus] = useState<'Active' | 'Inactive'>(
    editingProduct?.status === 'Inactive' ? 'Inactive' : 'Active'
  );
  const [mainImageUrl, setMainImageUrl] = useState(
    editingProduct?.images[0]?.src ?? '/src/assets/images/product_sp_square_optical_1797326614857.jpg'
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(() =>
    editingProduct ? editingProduct.images.slice(1).map((i) => i.src).filter(Boolean) : []
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setSku(editingProduct.sku);
      setShortDescription(editingProduct.shortDescription ?? editingProduct.tagline);
      setDescription(editingProduct.description);
      setPrice(String(editingProduct.regularPrice ?? editingProduct.price));
      setDiscountPrice(editingProduct.discountPrice ? String(editingProduct.discountPrice) : '');
      setPrimaryCategory(editingProduct.primaryCategory);
      setStock(String(editingProduct.stock ?? 15));
      setFeatured(Boolean(editingProduct.featured));
      setStatus(editingProduct.status === 'Inactive' ? 'Inactive' : 'Active');
      setMainImageUrl(
        editingProduct.images[0]?.src ??
          '/src/assets/images/product_sp_square_optical_1797326614857.jpg'
      );
      setGalleryImages(editingProduct.images.slice(1).map((i) => i.src).filter(Boolean));
    } else {
      setName('');
      setSku('');
      setShortDescription('');
      setDescription('');
      setPrice('');
      setDiscountPrice('');
      setPrimaryCategory(defaultCat);
      setStock('15');
      setFeatured(false);
      setStatus('Active');
      setMainImageUrl('/src/assets/images/product_sp_square_optical_1797326614857.jpg');
      setGalleryImages([]);
    }
  }, [editingProduct, defaultCat]);

  const handleAddGalleryImage = () => {
    if (!newGalleryUrl.trim()) return;
    setGalleryImages((prev) => [...prev, newGalleryUrl.trim()]);
    setNewGalleryUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedPrice = Number(price);
    const parsedDiscount = discountPrice.trim() ? Number(discountPrice) : null;
    if (!name.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('Please provide a valid product name and regular price.');
      return;
    }
    if (parsedDiscount !== null && (!Number.isFinite(parsedDiscount) || parsedDiscount >= parsedPrice)) {
      setErrorMsg('Discount price must be lower than the regular price.');
      return;
    }

    const images = [
      { src: mainImageUrl.trim(), alt: `${name.trim()} optical spectacle frame`, label: 'Front View' },
      ...galleryImages.map((src, idx) => ({
        src,
        alt: `${name.trim()} view ${idx + 2}`,
        label: `Angle ${idx + 2}`,
      })),
    ];

    setIsSaving(true);
    try {
      const endpoint = editingProduct
        ? `/api/admin/products/${encodeURIComponent(editingProduct.id)}`
        : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await adminFetch(endpoint, {
        method,
        body: JSON.stringify({
          name: name.trim(),
          sku: sku.trim() || undefined,
          shortDescription: shortDescription.trim(),
          description: description.trim() || shortDescription.trim(),
          price: parsedPrice,
          discountPrice: parsedDiscount,
          primaryCategory,
          stock: Math.max(0, Math.floor(Number(stock) || 0)),
          featured,
          status,
          images,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not save product.');
        return;
      }

      await refreshStorefront();
      onSaved(editingProduct ? 'Product updated successfully.' : 'New product saved.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingProduct) return;
    const res = await adminFetch(`/api/admin/products/${encodeURIComponent(editingProduct.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await refreshStorefront();
      onDeleted();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-black/10 bg-white p-6 sm:p-7 space-y-6"
    >
      <div className="border-b border-black/8 pb-4">
        <h2 className="font-display text-xl font-bold text-[#111111]">
          {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Optical Frame'}
        </h2>
        <p className="text-xs text-[#52525B] mt-0.5">
          All changes are saved directly to the database and reflect immediately on the storefront.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-[#111111] mb-1">
            Product Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Sand Peter Verona Titanium"
            className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none min-h-[44px]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111111] mb-1">
            Product Category *
          </label>
          <select
            value={primaryCategory}
            onChange={(e) => setPrimaryCategory(e.target.value)}
            className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none min-h-[44px]"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111111] mb-1">
            Product Price (INR) *
          </label>
          <input
            type="number"
            min="1"
            step="1"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="4990"
            className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#2563EB] focus:outline-none min-h-[44px]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111111] mb-1">
            Discount Price (Optional, INR)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            placeholder="4290"
            className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#2563EB] focus:outline-none min-h-[44px]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111111] mb-1">
            Product Stock *
          </label>
          <input
            type="number"
            min="0"
            step="1"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#2563EB] focus:outline-none min-h-[44px]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Featured Product
            </label>
            <select
              value={featured ? 'yes' : 'no'}
              onChange={(e) => setFeatured(e.target.value === 'yes')}
              className="w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none min-h-[44px]"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Product Status
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value === 'Inactive' ? 'Inactive' : 'Active')
              }
              className="w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none min-h-[44px]"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-[#111111] mb-1">
            Short Description *
          </label>
          <input
            type="text"
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Featherweight Japanese beta-titanium optical spectacle frame"
            className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none min-h-[44px]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-[#111111] mb-1">
            Full Description *
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed craftsmanship notes, frame materials, bridge geometry..."
            className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <ImageUploadField
            label="Primary Product Image *"
            value={mainImageUrl}
            onChange={setMainImageUrl}
            helperText="Upload a JPEG/PNG/WebP image or keep an existing optical product image URL."
          />
        </div>

        <div className="md:col-span-2 space-y-3 rounded-xl border border-black/8 bg-[#F8FAFC] p-4">
          <div className="text-xs font-semibold text-[#111111]">
            Additional Multiple Product Images (Optional)
          </div>
          <ImageUploadField
            label="Upload or Paste Additional Angle URL"
            value={newGalleryUrl}
            onChange={setNewGalleryUrl}
          />
          <button
            type="button"
            onClick={handleAddGalleryImage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add to Product Gallery</span>
          </button>

          {galleryImages.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-2">
              {galleryImages.map((src, idx) => (
                <div
                  key={`${src}-${idx}`}
                  className="relative h-20 w-28 overflow-hidden rounded-lg border border-black/10 bg-white"
                >
                  <img src={src} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label="Remove gallery image"
                    onClick={() =>
                      setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white hover:bg-black cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {errorMsg && <p className="text-xs font-medium text-[#DC2626]">{errorMsg}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/8 pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer min-h-[42px]"
          >
            {isSaving
              ? 'Saving...'
              : editingProduct
                ? 'Update Product'
                : 'Save Product'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-black/15 bg-white px-5 py-2.5 text-sm font-medium text-[#111111] hover:bg-slate-50 cursor-pointer min-h-[42px]"
          >
            Cancel
          </button>
        </div>

        {editingProduct && (
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer min-h-[42px]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete Product</span>
          </button>
        )}
      </div>
    </form>
  );
}

interface AllProductsTableProps {
  onEditProduct: (product: Product) => void;
  onAddNew: () => void;
}

export function AdminAllProductsSection({ onEditProduct, onAddNew }: AllProductsTableProps) {
  const { adminFetch } = useAdminAuth();
  const { refreshStorefront } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        adminFetch('/api/admin/products'),
        adminFetch('/api/admin/categories'),
      ]);
      if (pRes.ok) {
        const pData = await pRes.json();
        setProducts(pData.products ?? []);
      }
      if (cRes.ok) {
        const cData = await cRes.json();
        setCategories(cData.categories ?? []);
      }
    } finally {
      setIsLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.primaryCategory !== categoryFilter) {
        return false;
      }
      if (q && !`${p.name} ${p.sku} ${p.primaryCategory}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, categoryFilter]);

  const handleDelete = async (id: string) => {
    const res = await adminFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await loadData();
      await refreshStorefront();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111111]">All Products</h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Search, filter, edit, or delete Sand Peter spectacle frames in the catalog.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer min-h-[40px]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full rounded-lg border border-black/12 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-black/12 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none min-h-[42px]"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-black/10 bg-white overflow-x-auto">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[#52525B]">Loading products...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#52525B]">
            No products match your search or filter.
          </div>
        ) : (
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-black/8 bg-[#F8FAFC] text-xs font-semibold text-[#52525B]">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-right">Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/6">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-[#F8FAFC]/80">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          product.images[0]?.src ??
                          '/src/assets/images/product_sp_square_optical_1797326614857.jpg'
                        }
                        alt={product.name}
                        className="h-12 w-16 shrink-0 rounded-lg object-cover border border-black/8 bg-[#F7F6F5]"
                      />
                      <div>
                        <div className="font-semibold text-[#111111]">{product.name}</div>
                        <div className="text-xs font-mono text-[#71717A]">{product.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#3F3F46]">{product.primaryCategory}</td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    <div className="font-semibold text-[#111111]">{formatINR(product.price)}</div>
                    {product.compareAtPrice && product.compareAtPrice > product.price && (
                      <div className="text-xs text-[#71717A] line-through">
                        {formatINR(product.compareAtPrice)}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums font-medium text-[#111111]">
                    {product.stock ?? 0}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold">
                    <span
                      className={
                        product.status === 'Inactive' ? 'text-amber-700' : 'text-emerald-700'
                      }
                    >
                      {product.status ?? 'Active'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditProduct(product)}
                        className="inline-flex items-center gap-1 rounded-lg border border-black/12 px-2.5 py-1.5 text-xs font-medium text-[#111111] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
