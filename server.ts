import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  type AdminRequest,
  constantTimeCompareStrings,
  getAdminAuthStatus,
  hashPassword,
  requireAdmin,
  revokeAdminToken,
  signAdminToken,
  verifyPasswordHash,
} from './src/server/auth.ts';
import { db, getStoreSettingsMap, seedDatabaseIfNeeded } from './src/server/db.ts';
import { resolveSafeUploadPath, saveValidatedImageUpload } from './src/server/uploads.ts';

dotenv.config();

seedDatabaseIfNeeded();

const VALID_ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'] as const;
const VALID_PRODUCT_STATUSES = ['Active', 'Inactive'] as const;

function sanitizeSafeUrl(rawUrl: string | undefined | null, fallback = ''): string {
  const val = (rawUrl ?? '').trim();
  if (!val) return fallback;
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return val;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function parseJsonSafely<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface DbProductRow {
  id: string;
  sku: string;
  brand: string;
  name: string;
  tagline: string;
  short_description: string;
  description: string;
  price: number;
  discount_price: number | null;
  compare_at_price: number | null;
  category_id: number | null;
  primary_category: string;
  categories_json: string;
  stock: number;
  featured: number;
  status: string;
  availability: string;
  colors_json: string;
  specs_json: string;
  images_json: string;
  rating: number;
  review_count: number;
  created_at: string;
  updated_at: string;
}

function mapProductRow(row: DbProductRow) {
  const effectivePrice =
    row.discount_price !== null &&
    row.discount_price > 0 &&
    row.discount_price < row.price
      ? row.discount_price
      : row.price;
  const compareAt =
    row.discount_price !== null &&
    row.discount_price > 0 &&
    row.discount_price < row.price
      ? row.price
      : row.compare_at_price ?? undefined;

  return {
    id: row.id,
    sku: row.sku,
    brand: row.brand,
    name: row.name,
    tagline: row.tagline || row.short_description,
    shortDescription: row.short_description || row.tagline,
    description: row.description,
    price: effectivePrice,
    regularPrice: row.price,
    discountPrice:
      row.discount_price !== null && row.discount_price > 0 ? row.discount_price : undefined,
    compareAtPrice: compareAt,
    categoryId: row.category_id,
    primaryCategory: row.primary_category,
    categories: parseJsonSafely<string[]>(row.categories_json, [row.primary_category]),
    stock: row.stock,
    featured: Boolean(row.featured),
    status: row.status === 'Inactive' ? 'Inactive' : 'Active',
    availability: row.stock <= 0 ? 'Out of Stock' : row.stock <= 8 ? 'Limited Run' : row.availability,
    colors: parseJsonSafely(row.colors_json, [{ name: 'Matte Black', hex: '#18181B' }]),
    specs: parseJsonSafely(row.specs_json, {
      lensWidth: 50,
      bridgeWidth: 19,
      templeLength: 145,
      frameWidth: 138,
      lensHeight: 42,
      material: 'Italian Acetate / Titanium',
      shape: 'Square',
      weightGrams: 18,
      hingeType: '5-Barrel Precision Hinge',
      bridgeStyle: 'Keyhole Ergonomic Bridge',
      fit: 'Medium',
    }),
    images: parseJsonSafely<Array<{ src: string; alt: string; label?: string }>>(
      row.images_json,
      []
    ),
    rating: Number(row.rating ?? 4.8),
    reviewCount: Number(row.review_count ?? 0),
    createdAt: row.created_at,
  };
}

function mapBannerRow(row: {
  id: number;
  title: string;
  description: string;
  kicker: string;
  button_text: string;
  button_link: string;
  image_url: string;
  image_alt: string;
  layout: string;
  sort_order: number;
  is_active: number;
}) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    kicker: row.kicker,
    buttonText: row.button_text,
    buttonLink: row.button_link,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    layout: row.layout === 'split' ? 'split' : 'overlay',
    sortOrder: row.sort_order,
    isActive: Boolean(row.is_active),
  };
}

function mapCategoryRow(row: {
  id: number;
  name: string;
  slug: string;
  subtitle: string;
  frame_count_label: string;
  image_url: string;
  sort_order: number;
  is_active: number;
}) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    subtitle: row.subtitle,
    frameCountLabel: row.frame_count_label,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
    isActive: Boolean(row.is_active),
  };
}

function getOrdersWithItems(whereClause = '', params: Array<string | number> = []) {
  const query = `SELECT * FROM orders ${whereClause} ORDER BY datetime(created_at) DESC, id DESC`;
  const orders = db.prepare(query).all(...params) as Array<{
    id: number;
    order_code: string;
    customer_id: number | null;
    customer_name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postal_code: string;
    subtotal: number;
    shipping: number;
    total: number;
    payment_method: string;
    upi_link: string;
    payment_screenshot: string;
    status: string;
    created_at: string;
    updated_at: string;
  }>;

  const getItemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');

  return orders.map((order) => {
    const items = getItemsStmt.all(order.id) as Array<{
      id: number;
      product_id: string;
      product_name: string;
      sku: string;
      color_name: string;
      unit_price: number;
      quantity: number;
      image_src: string;
    }>;

    return {
      id: order.id,
      orderId: order.order_code,
      customerId: order.customer_id,
      customerName: order.customer_name,
      email: order.email,
      phone: order.phone,
      address: order.address,
      city: order.city,
      state: order.state,
      postalCode: order.postal_code,
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      paymentMethod: order.payment_method,
      upiLink: order.upi_link,
      paymentScreenshot: order.payment_screenshot || undefined,
      status: order.status,
      createdAt: order.created_at,
      items: items.map((item) => ({
        productId: item.product_id,
        name: item.product_name,
        sku: item.sku,
        colorName: item.color_name,
        unitPrice: item.unit_price,
        quantity: item.quantity,
        imageSrc: item.image_src,
      })),
    };
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);

  app.use(express.json({ limit: '8mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // Serve validated uploaded images safely
  app.get('/uploads/:filename', (req, res) => {
    const safePath = resolveSafeUploadPath(req.params.filename);
    if (!safePath) {
      res.status(404).json({ error: 'Image not found' });
      return;
    }
    res.sendFile(safePath);
  });

  // ==================== PUBLIC STOREFRONT APIs ====================

  app.get('/api/storefront', (_req, res) => {
    try {
      const banners = (
        db
          .prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
          .all() as Parameters<typeof mapBannerRow>[0][]
      ).map(mapBannerRow);

      const categories = (
        db
          .prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
          .all() as Parameters<typeof mapCategoryRow>[0][]
      ).map(mapCategoryRow);

      const products = (
        db
          .prepare("SELECT * FROM products WHERE status = 'Active' ORDER BY datetime(created_at) DESC")
          .all() as unknown as DbProductRow[]
      ).map(mapProductRow);

      const reviews = (
        db
          .prepare('SELECT * FROM reviews ORDER BY date DESC, datetime(created_at) DESC')
          .all() as Array<{
          id: string;
          product_id: string;
          author: string;
          city: string;
          rating: number;
          title: string;
          comment: string;
          date: string;
          verified_purchase: number;
        }>
      ).map((r) => ({
        id: r.id,
        productId: r.product_id,
        author: r.author,
        city: r.city,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        date: r.date,
        verifiedPurchase: Boolean(r.verified_purchase),
      }));

      const settingsMap = getStoreSettingsMap();

      res.json({
        banners,
        categories,
        products,
        reviews,
        settings: {
          storeName: settingsMap.store_name ?? 'INFINITY EYEWEAR',
          scannerEnabled: settingsMap.scanner_enabled !== 'false',
          scannerQrImage: sanitizeSafeUrl(settingsMap.scanner_qr_image),
          upiEnabled: settingsMap.upi_enabled !== 'false',
          codEnabled: settingsMap.cod_enabled !== 'false',
          upiId: settingsMap.upi_id ?? 'infinityeyewear@okicici',
          upiMerchantName: settingsMap.upi_merchant_name ?? 'Infinity Eyewear',
          freeShippingThreshold: Number(settingsMap.free_shipping_threshold ?? 2999),
          standardShippingFee: Number(settingsMap.standard_shipping_fee ?? 149),
          phone: settingsMap.phone ?? '+91 98204 71920',
          email: settingsMap.email ?? 'concierge@infinityeyewear.in',
          address: settingsMap.address ?? '42 Linking Road, Bandra West, Mumbai 400050, India',
        },
      });
    } catch (error) {
      console.error('Storefront load error:', error);
      res.status(500).json({ error: 'Unable to load storefront catalog.' });
    }
  });

  app.post('/api/visitors/track', (req, res) => {
    try {
      const tokenRaw = typeof req.body?.visitorToken === 'string' ? req.body.visitorToken.trim() : '';
      const token =
        tokenRaw && /^[a-zA-Z0-9_-]{8,64}$/.test(tokenRaw)
          ? tokenRaw
          : crypto.randomUUID();
      db.prepare(`
        INSERT INTO visitors (visitor_token, page_views, first_seen, last_seen)
        VALUES (?, 1, datetime('now'), datetime('now'))
        ON CONFLICT(visitor_token) DO UPDATE SET
          page_views = page_views + 1,
          last_seen = datetime('now')
      `).run(token);
      res.json({ ok: true, visitorToken: token });
    } catch (error) {
      console.error('Visitor track error:', error);
      res.status(500).json({ error: 'Failed to record visitor.' });
    }
  });

  // Cart APIs (persisted in cart_items table)
  function getCartSessionId(req: express.Request): string {
    const raw = String(req.headers['x-cart-session'] ?? '').trim();
    if (/^[a-zA-Z0-9_-]{8,80}$/.test(raw)) return raw;
    return '';
  }

  function loadSessionCart(sessionId: string) {
    if (!sessionId) return [];
    const rows = db
      .prepare('SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC')
      .all(sessionId) as Array<{
      product_id: string;
      color_name: string;
      color_hex: string;
      color_filter: string | null;
      quantity: number;
    }>;

    return rows.map((row) => ({
      productId: row.product_id,
      selectedColor: {
        name: row.color_name,
        hex: row.color_hex,
        imageFilter: row.color_filter ?? undefined,
      },
      quantity: row.quantity,
    }));
  }

  app.get('/api/cart', (req, res) => {
    try {
      const sessionId = getCartSessionId(req);
      res.json({ items: loadSessionCart(sessionId) });
    } catch (error) {
      console.error('Cart load error:', error);
      res.status(500).json({ error: 'Failed to load cart.' });
    }
  });

  app.post('/api/cart', (req, res) => {
    try {
      const sessionId = getCartSessionId(req);
      if (!sessionId) {
        res.status(400).json({ error: 'Missing valid cart session header.' });
        return;
      }
      const productId = String(req.body?.productId ?? '').trim();
      const colorName = String(req.body?.colorName ?? 'Standard').trim();
      const colorHex = String(req.body?.colorHex ?? '#111111').trim();
      const colorFilter =
        typeof req.body?.colorFilter === 'string' ? req.body.colorFilter : null;
      const quantity = Math.max(1, Math.min(25, Math.floor(Number(req.body?.quantity ?? 1))));

      const product = db
        .prepare("SELECT id, stock FROM products WHERE id = ? AND status = 'Active'")
        .get(productId) as { id: string; stock: number } | undefined;
      if (!product) {
        res.status(404).json({ error: 'Product is not available.' });
        return;
      }

      db.prepare(`
        INSERT INTO cart_items (session_id, product_id, color_name, color_hex, color_filter, quantity, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(session_id, product_id, color_name) DO UPDATE SET
          quantity = MIN(25, cart_items.quantity + excluded.quantity),
          updated_at = datetime('now')
      `).run(sessionId, productId, colorName, colorHex, colorFilter, quantity);

      res.json({ items: loadSessionCart(sessionId) });
    } catch (error) {
      console.error('Cart add error:', error);
      res.status(500).json({ error: 'Failed to add item to cart.' });
    }
  });

  app.patch('/api/cart', (req, res) => {
    try {
      const sessionId = getCartSessionId(req);
      if (!sessionId) {
        res.status(400).json({ error: 'Missing valid cart session header.' });
        return;
      }
      const productId = String(req.body?.productId ?? '').trim();
      const colorName = String(req.body?.colorName ?? '').trim();
      const quantity = Math.floor(Number(req.body?.quantity ?? 0));

      if (quantity <= 0) {
        db.prepare(
          'DELETE FROM cart_items WHERE session_id = ? AND product_id = ? AND color_name = ?'
        ).run(sessionId, productId, colorName);
      } else {
        db.prepare(`
          UPDATE cart_items
          SET quantity = ?, updated_at = datetime('now')
          WHERE session_id = ? AND product_id = ? AND color_name = ?
        `).run(Math.min(25, quantity), sessionId, productId, colorName);
      }
      res.json({ items: loadSessionCart(sessionId) });
    } catch (error) {
      console.error('Cart update error:', error);
      res.status(500).json({ error: 'Failed to update cart.' });
    }
  });

  app.delete('/api/cart', (req, res) => {
    try {
      const sessionId = getCartSessionId(req);
      if (!sessionId) {
        res.json({ items: [] });
        return;
      }
      const productId = typeof req.query.productId === 'string' ? req.query.productId : '';
      const colorName = typeof req.query.colorName === 'string' ? req.query.colorName : '';
      if (productId && colorName) {
        db.prepare(
          'DELETE FROM cart_items WHERE session_id = ? AND product_id = ? AND color_name = ?'
        ).run(sessionId, productId, colorName);
      } else {
        db.prepare('DELETE FROM cart_items WHERE session_id = ?').run(sessionId);
      }
      res.json({ items: loadSessionCart(sessionId) });
    } catch (error) {
      console.error('Cart clear error:', error);
      res.status(500).json({ error: 'Failed to remove cart item.' });
    }
  });

  app.post('/api/orders/payment-screenshot', (req, res) => {
    const sessionId = getCartSessionId(req);
    if (!sessionId) {
      res.status(400).json({ error: 'Missing valid cart session header.' });
      return;
    }
    try {
      const mimeType = String(req.body?.mimeType ?? '');
      const dataBase64 = String(req.body?.dataBase64 ?? '');
      const uploaded = saveValidatedImageUpload(mimeType, dataBase64);
      res.status(201).json(uploaded);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Payment screenshot upload failed.';
      res.status(400).json({ error: msg });
    }
  });

  // Checkout Order Creation (creates customers + orders + order_items in DB)
  app.post('/api/orders', (req, res) => {
    const body = req.body ?? {};
    const customerName = String(body.customerName ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const phone = String(body.phone ?? '').trim();
    const address = String(body.address ?? '').trim();
    const city = String(body.city ?? '').trim();
    const state = String(body.state ?? '').trim();
    const postalCode = String(body.postalCode ?? '').trim();
    const paymentMethod =
      body.paymentMethod === 'Cash on Delivery'
        ? 'Cash on Delivery'
        : body.paymentMethod === 'Payment QR Scanner'
          ? 'Payment QR Scanner'
          : 'Google Pay / UPI';
    const rawScreenshot = String(body.paymentScreenshot ?? '').trim();
    const paymentScreenshot =
      rawScreenshot && /^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/i.test(rawScreenshot)
        ? rawScreenshot
        : '';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !email || !phone || !address || !city || !state || !postalCode) {
      res.status(400).json({ error: 'Please complete all delivery and contact fields.' });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      res.status(400).json({ error: 'Please enter a valid 10-digit phone number.' });
      return;
    }
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    const settings = getStoreSettingsMap();
    if (paymentMethod === 'Cash on Delivery' && settings.cod_enabled === 'false') {
      res.status(400).json({ error: 'Cash on Delivery is currently disabled.' });
      return;
    }
    if (paymentMethod === 'Google Pay / UPI' && settings.upi_enabled === 'false') {
      res.status(400).json({ error: 'UPI payment is currently disabled.' });
      return;
    }
    if (paymentMethod === 'Payment QR Scanner' && settings.scanner_enabled === 'false') {
      res.status(400).json({ error: 'Payment QR Scanner is currently disabled.' });
      return;
    }
    if (paymentMethod !== 'Cash on Delivery' && !paymentScreenshot) {
      res.status(400).json({
        error: 'Please upload your payment screenshot before confirming your order.',
      });
      return;
    }

    const sessionId = getCartSessionId(req);

    try {
      db.exec('BEGIN');

      const getProductStmt = db.prepare("SELECT * FROM products WHERE id = ? AND status = 'Active'");
      const resolvedItems: Array<{
        productId: string;
        name: string;
        sku: string;
        colorName: string;
        unitPrice: number;
        quantity: number;
        imageSrc: string;
      }> = [];

      let subtotal = 0;

      for (const rawItem of rawItems) {
        const pid = String(rawItem?.productId ?? '').trim();
        const qty = Math.max(1, Math.min(25, Math.floor(Number(rawItem?.quantity ?? 1))));
        const colorName = String(rawItem?.colorName ?? 'Standard').trim();
        const row = getProductStmt.get(pid) as DbProductRow | undefined;
        if (!row) {
          throw new Error(`One of the selected frames (${pid}) is no longer available.`);
        }
        if (row.stock < qty) {
          throw new Error(`Insufficient stock for ${row.name}. Only ${row.stock} remaining.`);
        }
        const mapped = mapProductRow(row);
        subtotal += mapped.price * qty;
        resolvedItems.push({
          productId: mapped.id,
          name: mapped.name,
          sku: mapped.sku,
          colorName,
          unitPrice: mapped.price,
          quantity: qty,
          imageSrc: mapped.images[0]?.src ?? '',
        });
      }

      const freeThreshold = Number(settings.free_shipping_threshold ?? 2999);
      const stdFee = Number(settings.standard_shipping_fee ?? 149);
      const shipping = subtotal === 0 || subtotal >= freeThreshold ? 0 : stdFee;
      const total = subtotal + shipping;
      const orderCode = `SP-${Math.floor(100000 + Math.random() * 900000)}`;

      const upiId = settings.upi_id ?? 'infinityeyewear@okicici';
      const upiMerchant = settings.upi_merchant_name ?? 'Infinity Eyewear';
      const upiLink =
        paymentMethod === 'Google Pay / UPI' || paymentMethod === 'Payment QR Scanner'
          ? `upi://pay?${new URLSearchParams({
              pa: upiId,
              pn: upiMerchant,
              am: total.toFixed(2),
              cu: 'INR',
              tn: `Infinity Eyewear ${orderCode}`,
            }).toString()}`
          : '';

      const customerRow = db
        .prepare(`
          INSERT INTO customers (name, email, phone, address, city, state, postal_code, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
          ON CONFLICT(email) DO UPDATE SET
            name = excluded.name,
            phone = excluded.phone,
            address = excluded.address,
            city = excluded.city,
            state = excluded.state,
            postal_code = excluded.postal_code,
            updated_at = datetime('now')
          RETURNING id
        `)
        .get(customerName, email, phone, address, city, state, postalCode) as { id: number };

      const orderRow = db
        .prepare(`
          INSERT INTO orders (
            order_code, customer_id, customer_name, email, phone, address, city, state, postal_code,
            subtotal, shipping, total, payment_method, upi_link, payment_screenshot, status
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
          RETURNING id, created_at
        `)
        .get(
          orderCode,
          customerRow.id,
          customerName,
          email,
          phone,
          address,
          city,
          state,
          postalCode,
          subtotal,
          shipping,
          total,
          paymentMethod,
          upiLink,
          paymentScreenshot
        ) as { id: number; created_at: string };

      const insertItemStmt = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, sku, color_name, unit_price, quantity, image_src)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const decrementStockStmt = db.prepare(`
        UPDATE products SET stock = MAX(0, stock - ?), updated_at = datetime('now') WHERE id = ?
      `);

      for (const item of resolvedItems) {
        insertItemStmt.run(
          orderRow.id,
          item.productId,
          item.name,
          item.sku,
          item.colorName,
          item.unitPrice,
          item.quantity,
          item.imageSrc
        );
        decrementStockStmt.run(item.quantity, item.productId);
      }

      if (sessionId) {
        db.prepare('DELETE FROM cart_items WHERE session_id = ?').run(sessionId);
      }

      db.exec('COMMIT');

      res.status(201).json({
        order: {
          id: orderRow.id,
          orderId: orderCode,
          customerId: customerRow.id,
          customerName,
          email,
          phone,
          address,
          city,
          state,
          postalCode,
          items: resolvedItems,
          subtotal,
          shipping,
          total,
          paymentMethod,
          upiLink,
          paymentScreenshot: paymentScreenshot || undefined,
          status: 'Pending',
          createdAt: orderRow.created_at,
        },
      });
    } catch (error) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure if transaction already aborted
      }
      console.error('Order creation error:', error);
      const message = error instanceof Error ? error.message : 'Unable to place order.';
      res.status(400).json({ error: message });
    }
  });

  // Customer Order Lookup for My Account
  app.get('/api/account/orders', (req, res) => {
    try {
      const email = String(req.query.email ?? '').trim().toLowerCase();
      const phone = String(req.query.phone ?? '').replace(/\D/g, '');
      if (!email || phone.length < 4) {
        res.status(400).json({ error: 'Provide your email address and phone number.' });
        return;
      }

      const matchingOrders = getOrdersWithItems('WHERE lower(email) = ?', [email]).filter((ord) => {
        const storedDigits = ord.phone.replace(/\D/g, '');
        return storedDigits.endsWith(phone.slice(-6)) || phone.endsWith(storedDigits.slice(-6));
      });

      const customer = db
        .prepare('SELECT id, name, email, phone, address, city, state, postal_code FROM customers WHERE lower(email) = ?')
        .get(email);

      res.json({ customer: customer ?? null, orders: matchingOrders });
    } catch (error) {
      console.error('Account lookup error:', error);
      res.status(500).json({ error: 'Unable to retrieve account order history.' });
    }
  });

  app.post('/api/reviews', (req, res) => {
    try {
      const productId = String(req.body?.productId ?? '').trim();
      const author = String(req.body?.author ?? '').trim();
      const city = String(req.body?.city ?? 'India').trim() || 'India';
      const rating = Math.max(1, Math.min(5, Math.round(Number(req.body?.rating ?? 5))));
      const title = String(req.body?.title ?? '').trim();
      const comment = String(req.body?.comment ?? '').trim();

      if (!productId || !author || !title || !comment) {
        res.status(400).json({ error: 'Please complete all review fields.' });
        return;
      }

      const id = `rev-${Date.now()}`;
      const date = new Date().toISOString().slice(0, 10);

      db.prepare(`
        INSERT INTO reviews (id, product_id, author, city, rating, title, comment, date, verified_purchase)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
      `).run(id, productId, author, city, rating, title, comment, date);

      const stats = db
        .prepare('SELECT COUNT(*) AS cnt, AVG(rating) AS avg_rating FROM reviews WHERE product_id = ?')
        .get(productId) as { cnt: number; avg_rating: number | null };

      if (stats.cnt > 0 && stats.avg_rating !== null) {
        db.prepare('UPDATE products SET review_count = MAX(review_count, ?), rating = ? WHERE id = ?').run(
          stats.cnt,
          Number(stats.avg_rating.toFixed(1)),
          productId
        );
      }

      res.status(201).json({
        review: {
          id,
          productId,
          author,
          city,
          rating,
          title,
          comment,
          date,
          verifiedPurchase: true,
        },
      });
    } catch (error) {
      console.error('Review submit error:', error);
      res.status(500).json({ error: 'Failed to save review.' });
    }
  });

  app.post('/api/contact', (req, res) => {
    try {
      const name = String(req.body?.name ?? '').trim();
      const email = String(req.body?.email ?? '').trim();
      const phone = String(req.body?.phone ?? '').trim();
      const subject = String(req.body?.subject ?? 'General Inquiry').trim();
      const message = String(req.body?.message ?? '').trim();

      if (!name || !email || !phone || !message) {
        res.status(400).json({ error: 'Please complete all required fields.' });
        return;
      }

      db.prepare(`
        INSERT INTO contact_messages (name, email, phone, subject, message)
        VALUES (?, ?, ?, ?, ?)
      `).run(name, email, phone, subject, message);

      res.status(201).json({ ok: true });
    } catch (error) {
      console.error('Contact form error:', error);
      res.status(500).json({ error: 'Failed to save inquiry.' });
    }
  });

  // ==================== ADMIN AUTH APIs ====================

  app.get('/api/admin/auth/status', (_req, res) => {
    res.json(getAdminAuthStatus());
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const status = getAdminAuthStatus();
    if (!status.needsInitialSetup) {
      res.status(409).json({ error: 'Admin account is already initialized. Please sign in.' });
      return;
    }

    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '');
    if (username.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(username)) {
      res.status(400).json({ error: 'Username must be at least 3 alphanumeric characters.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    try {
      const hash = hashPassword(password);
      const row = db
        .prepare(`
          INSERT INTO admins (username, password_hash, role)
          VALUES (?, ?, 'admin')
          RETURNING id, username, role
        `)
        .get(username, hash) as { id: number; username: string; role: 'admin' };

      const token = signAdminToken({ id: row.id, username: row.username, role: 'admin' });
      res.status(201).json({ token, admin: { username: row.username, role: row.role } });
    } catch (error) {
      console.error('Admin setup error:', error);
      res.status(409).json({ error: 'Admin account already exists.' });
    }
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '');

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const envPass = (process.env['ADMIN_PASSCODE'] ?? '').trim();
    const envUser = (process.env['ADMIN_USERNAME'] ?? 'admin').trim() || 'admin';

    if (envPass.length > 0) {
      if (
        constantTimeCompareStrings(username, envUser) &&
        constantTimeCompareStrings(password, envPass)
      ) {
        const token = signAdminToken({ id: 0, username: envUser, role: 'admin' });
        res.json({ token, admin: { username: envUser, role: 'admin' } });
        return;
      }
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }

    const adminRow = db
      .prepare('SELECT id, username, password_hash, role FROM admins WHERE username = ?')
      .get(username) as
      | { id: number; username: string; password_hash: string; role: 'admin' }
      | undefined;

    if (!adminRow || !verifyPasswordHash(password, adminRow.password_hash)) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const token = signAdminToken({
      id: adminRow.id,
      username: adminRow.username,
      role: 'admin',
    });
    res.json({ token, admin: { username: adminRow.username, role: adminRow.role } });
  });

  app.get('/api/admin/auth/me', requireAdmin, (req: AdminRequest, res) => {
    res.json({ admin: { username: req.admin!.username, role: req.admin!.role } });
  });

  app.post('/api/admin/auth/logout', requireAdmin, (req: AdminRequest, res) => {
    const authHeader = req.headers.authorization ?? '';
    const token = authHeader.slice('Bearer '.length).trim();
    revokeAdminToken(token);
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/change-password', requireAdmin, (req: AdminRequest, res) => {
    const envPass = (process.env['ADMIN_PASSCODE'] ?? '').trim();
    if (envPass.length > 0) {
      res.status(400).json({
        error: 'Password is managed via ADMIN_PASSCODE environment secret. Update it in Settings -> Secrets.',
      });
      return;
    }

    const currentPassword = String(req.body?.currentPassword ?? '');
    const newPassword = String(req.body?.newPassword ?? '');
    if (!currentPassword || newPassword.length < 6) {
      res.status(400).json({
        error: 'Current password and a new password (min 6 characters) are required.',
      });
      return;
    }

    const adminRow = db
      .prepare('SELECT id, password_hash FROM admins WHERE username = ?')
      .get(req.admin!.username) as { id: number; password_hash: string } | undefined;

    if (!adminRow || !verifyPasswordHash(currentPassword, adminRow.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const nextHash = hashPassword(newPassword);
    db.prepare("UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
      nextHash,
      adminRow.id
    );
    res.json({ ok: true });
  });

  // ==================== PROTECTED ADMIN APIs ====================

  app.post('/api/admin/upload', requireAdmin, (req: AdminRequest, res) => {
    try {
      const mimeType = String(req.body?.mimeType ?? '');
      const dataBase64 = String(req.body?.dataBase64 ?? '');
      const uploaded = saveValidatedImageUpload(mimeType, dataBase64);
      res.status(201).json(uploaded);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Image upload failed.';
      res.status(400).json({ error: msg });
    }
  });

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    try {
      const totalProducts = (
        db.prepare('SELECT COUNT(*) AS cnt FROM products').get() as { cnt: number }
      ).cnt;
      const totalOrders = (
        db.prepare('SELECT COUNT(*) AS cnt FROM orders').get() as { cnt: number }
      ).cnt;
      const revenueRow = db
        .prepare("SELECT COALESCE(SUM(total), 0) AS rev FROM orders WHERE status != 'Cancelled'")
        .get() as { rev: number };
      const visitorRow = db
        .prepare('SELECT COUNT(*) AS cnt, COALESCE(SUM(page_views), 0) AS views FROM visitors')
        .get() as { cnt: number; views: number };
      const totalCustomers = (
        db.prepare('SELECT COUNT(*) AS cnt FROM customers').get() as { cnt: number }
      ).cnt;

      const statusBreakdown = db
        .prepare('SELECT status, COUNT(*) AS count, COALESCE(SUM(total), 0) AS amount FROM orders GROUP BY status')
        .all() as Array<{ status: string; count: number; amount: number }>;

      const topProducts = db
        .prepare(`
          SELECT oi.product_id, oi.product_name, SUM(oi.quantity) AS units_sold, SUM(oi.unit_price * oi.quantity) AS revenue
          FROM order_items oi
          JOIN orders o ON o.id = oi.order_id
          WHERE o.status != 'Cancelled'
          GROUP BY oi.product_id, oi.product_name
          ORDER BY units_sold DESC
          LIMIT 6
        `)
        .all() as Array<{
        product_id: string;
        product_name: string;
        units_sold: number;
        revenue: number;
      }>;

      const recentOrders = getOrdersWithItems().slice(0, 6);

      res.json({
        kpis: {
          totalProducts,
          totalOrders,
          totalRevenue: Number(revenueRow.rev ?? 0),
          totalVisitors: Number(visitorRow.cnt ?? 0),
          totalPageViews: Number(visitorRow.views ?? 0),
          totalCustomers,
        },
        statusBreakdown,
        topProducts,
        recentOrders,
      });
    } catch (error) {
      console.error('Admin dashboard error:', error);
      res.status(500).json({ error: 'Failed to load dashboard metrics.' });
    }
  });

  // Banners CRUD
  app.get('/api/admin/banners', requireAdmin, (_req, res) => {
    const banners = (
      db
        .prepare('SELECT * FROM banners ORDER BY sort_order ASC, id ASC')
        .all() as Parameters<typeof mapBannerRow>[0][]
    ).map(mapBannerRow);
    res.json({ banners });
  });

  app.post('/api/admin/banners', requireAdmin, (req, res) => {
    const b = req.body ?? {};
    const title = String(b.title ?? '').trim();
    const description = String(b.description ?? '').trim();
    const kicker = String(b.kicker ?? 'SAND PETER · OPTICAL FRAMES').trim();
    const buttonText = String(b.buttonText ?? 'Shop Spectacle Frames').trim() || 'Shop Spectacle Frames';
    const buttonLink = sanitizeSafeUrl(b.buttonLink, '/shop');
    const imageUrl = sanitizeSafeUrl(b.imageUrl);
    const imageAlt = String(b.imageAlt ?? title).trim() || 'Sand Peter spectacle frame banner';
    const layout = b.layout === 'split' ? 'split' : 'overlay';
    const isActive = b.isActive === false ? 0 : 1;

    if (!title || !imageUrl) {
      res.status(400).json({ error: 'Banner title and image are required.' });
      return;
    }

    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM banners').get() as { m: number }
    ).m;

    const inserted = db
      .prepare(`
        INSERT INTO banners (title, description, kicker, button_text, button_link, image_url, image_alt, layout, sort_order, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
      `)
      .get(
        title,
        description,
        kicker,
        buttonText,
        buttonLink,
        imageUrl,
        imageAlt,
        layout,
        maxOrder + 1,
        isActive
      ) as Parameters<typeof mapBannerRow>[0];

    res.status(201).json({ banner: mapBannerRow(inserted) });
  });

  app.put('/api/admin/banners/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid banner ID.' });
      return;
    }
    const b = req.body ?? {};
    const title = String(b.title ?? '').trim();
    const description = String(b.description ?? '').trim();
    const kicker = String(b.kicker ?? 'SAND PETER · OPTICAL FRAMES').trim();
    const buttonText = String(b.buttonText ?? 'Shop Spectacle Frames').trim() || 'Shop Spectacle Frames';
    const buttonLink = sanitizeSafeUrl(b.buttonLink, '/shop');
    const imageUrl = sanitizeSafeUrl(b.imageUrl);
    const imageAlt = String(b.imageAlt ?? title).trim() || 'Sand Peter spectacle frame banner';
    const layout = b.layout === 'split' ? 'split' : 'overlay';
    const isActive = b.isActive === false ? 0 : 1;

    if (!title || !imageUrl) {
      res.status(400).json({ error: 'Banner title and image are required.' });
      return;
    }

    const updated = db
      .prepare(`
        UPDATE banners
        SET title = ?, description = ?, kicker = ?, button_text = ?, button_link = ?,
            image_url = ?, image_alt = ?, layout = ?, is_active = ?, updated_at = datetime('now')
        WHERE id = ?
        RETURNING *
      `)
      .get(
        title,
        description,
        kicker,
        buttonText,
        buttonLink,
        imageUrl,
        imageAlt,
        layout,
        isActive,
        id
      ) as Parameters<typeof mapBannerRow>[0] | undefined;

    if (!updated) {
      res.status(404).json({ error: 'Banner not found.' });
      return;
    }
    res.json({ banner: mapBannerRow(updated) });
  });

  app.patch('/api/admin/banners/reorder', requireAdmin, (req, res) => {
    const id = Number(req.body?.id);
    const direction = req.body?.direction === 'up' ? 'up' : 'down';
    const rows = db
      .prepare('SELECT id, sort_order FROM banners ORDER BY sort_order ASC, id ASC')
      .all() as Array<{ id: number; sort_order: number }>;

    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Banner not found.' });
      return;
    }
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx >= 0 && swapIdx < rows.length) {
      const temp = rows[idx];
      rows[idx] = rows[swapIdx];
      rows[swapIdx] = temp;
      const updateStmt = db.prepare('UPDATE banners SET sort_order = ? WHERE id = ?');
      rows.forEach((row, index) => {
        updateStmt.run(index + 1, row.id);
      });
    }

    const banners = (
      db
        .prepare('SELECT * FROM banners ORDER BY sort_order ASC, id ASC')
        .all() as Parameters<typeof mapBannerRow>[0][]
    ).map(mapBannerRow);
    res.json({ banners });
  });

  app.delete('/api/admin/banners/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM banners WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // Categories CRUD
  app.get('/api/admin/categories', requireAdmin, (_req, res) => {
    const categories = (
      db
        .prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC')
        .all() as Parameters<typeof mapCategoryRow>[0][]
    ).map(mapCategoryRow);
    res.json({ categories });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const subtitle = String(req.body?.subtitle ?? '').trim();
    const frameCountLabel = String(req.body?.frameCountLabel ?? 'Optical Frames').trim();
    const imageUrl =
      sanitizeSafeUrl(req.body?.imageUrl) ||
      '/src/assets/images/product_sp_square_optical_1797326614857.jpg';
    const isActive = req.body?.isActive === false ? 0 : 1;

    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }

    const slug = slugify(name);
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM categories').get() as { m: number }
    ).m;

    try {
      const inserted = db
        .prepare(`
          INSERT INTO categories (name, slug, subtitle, frame_count_label, image_url, sort_order, is_active)
          VALUES (?, ?, ?, ?, ?, ?, ?)
          RETURNING *
        `)
        .get(name, slug, subtitle, frameCountLabel, imageUrl, maxOrder + 1, isActive) as Parameters<
        typeof mapCategoryRow
      >[0];
      res.status(201).json({ category: mapCategoryRow(inserted) });
    } catch {
      res.status(409).json({ error: 'A category with that name already exists.' });
    }
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const name = String(req.body?.name ?? '').trim();
    const subtitle = String(req.body?.subtitle ?? '').trim();
    const frameCountLabel = String(req.body?.frameCountLabel ?? 'Optical Frames').trim();
    const imageUrl =
      sanitizeSafeUrl(req.body?.imageUrl) ||
      '/src/assets/images/product_sp_square_optical_1797326614857.jpg';
    const isActive = req.body?.isActive === false ? 0 : 1;

    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }

    const updated = db
      .prepare(`
        UPDATE categories
        SET name = ?, slug = ?, subtitle = ?, frame_count_label = ?, image_url = ?, is_active = ?
        WHERE id = ?
        RETURNING *
      `)
      .get(name, slugify(name), subtitle, frameCountLabel, imageUrl, isActive, id) as
      | Parameters<typeof mapCategoryRow>[0]
      | undefined;

    if (!updated) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ category: mapCategoryRow(updated) });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // Products CRUD
  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    const products = (
      db
        .prepare('SELECT * FROM products ORDER BY datetime(created_at) DESC')
        .all() as unknown as DbProductRow[]
    ).map(mapProductRow);
    res.json({ products });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const p = req.body ?? {};
    const name = String(p.name ?? '').trim();
    const shortDescription = String(p.shortDescription ?? '').trim();
    const description = String(p.description ?? '').trim() || shortDescription;
    const price = Number(p.price ?? 0);
    const discountRaw =
      p.discountPrice !== undefined && p.discountPrice !== null && p.discountPrice !== ''
        ? Number(p.discountPrice)
        : null;
    const discountPrice =
      discountRaw !== null && Number.isFinite(discountRaw) && discountRaw > 0 && discountRaw < price
        ? discountRaw
        : null;
    const primaryCategory = String(p.primaryCategory ?? "Men's Frames").trim();
    const stock = Math.max(0, Math.floor(Number(p.stock ?? 10)));
    const featured = p.featured ? 1 : 0;
    const status = VALID_PRODUCT_STATUSES.includes(p.status) ? p.status : 'Active';

    const rawImages = Array.isArray(p.images) ? p.images : [];
    const safeImages = rawImages
      .map((img: { src?: string; alt?: string; label?: string }, idx: number) => {
        const src = sanitizeSafeUrl(img?.src);
        if (!src) return null;
        return {
          src,
          alt: String(img?.alt ?? name).trim() || name,
          label: String(img?.label ?? (idx === 0 ? 'Front View' : `Angle ${idx + 1}`)).trim(),
        };
      })
      .filter((x: unknown): x is { src: string; alt: string; label: string } => x !== null);

    if (!name || !Number.isFinite(price) || price <= 0 || safeImages.length === 0) {
      res.status(400).json({
        error: 'Product name, valid regular price, and at least one product image are required.',
      });
      return;
    }

    const id = `${slugify(name)}-${Date.now().toString(36)}`;
    const sku = String(p.sku ?? '').trim() || `SP-${Math.floor(200 + Math.random() * 799)}`;
    const catRow = db
      .prepare('SELECT id FROM categories WHERE name = ?')
      .get(primaryCategory) as { id: number } | undefined;

    const colors = Array.isArray(p.colors) && p.colors.length > 0
      ? p.colors
      : [
          { name: 'Obsidian Matte Black', hex: '#18181B' },
          { name: 'Cobalt Blue Acetate', hex: '#2563EB' },
        ];

    const specs = p.specs ?? {
      lensWidth: 50,
      bridgeWidth: 19,
      templeLength: 145,
      frameWidth: 138,
      lensHeight: 42,
      material: 'Italian Cellulose Acetate & Titanium',
      shape: 'Square',
      weightGrams: 17,
      hingeType: '5-Barrel Precision Hinge',
      bridgeStyle: 'Balanced Nose Bridge',
      fit: 'Medium',
    };

    const inserted = db
      .prepare(`
        INSERT INTO products (
          id, sku, brand, name, tagline, short_description, description,
          price, discount_price, compare_at_price, category_id, primary_category,
          categories_json, stock, featured, status, availability,
          colors_json, specs_json, images_json, rating, review_count
        )
        VALUES (?, ?, 'SAND PETER', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'In Stock', ?, ?, ?, 4.9, 1)
        RETURNING *
      `)
      .get(
        id,
        sku,
        name,
        shortDescription,
        shortDescription,
        description,
        price,
        discountPrice,
        discountPrice ? price : null,
        catRow?.id ?? null,
        primaryCategory,
        JSON.stringify([primaryCategory]),
        stock,
        featured,
        status,
        JSON.stringify(colors),
        JSON.stringify(specs),
        JSON.stringify(safeImages)
      ) as unknown as DbProductRow;

    res.status(201).json({ product: mapProductRow(inserted) });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id ?? '').trim();
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as
      | DbProductRow
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const p = req.body ?? {};
    const name = String(p.name ?? existing.name).trim();
    const shortDescription = String(p.shortDescription ?? existing.short_description).trim();
    const description = String(p.description ?? existing.description).trim();
    const price = Number(p.price ?? existing.price);
    const discountRaw =
      p.discountPrice !== undefined && p.discountPrice !== null && p.discountPrice !== ''
        ? Number(p.discountPrice)
        : null;
    const discountPrice =
      discountRaw !== null && Number.isFinite(discountRaw) && discountRaw > 0 && discountRaw < price
        ? discountRaw
        : null;
    const primaryCategory = String(p.primaryCategory ?? existing.primary_category).trim();
    const stock = Math.max(0, Math.floor(Number(p.stock ?? existing.stock)));
    const featured = p.featured !== undefined ? (p.featured ? 1 : 0) : existing.featured;
    const status = VALID_PRODUCT_STATUSES.includes(p.status) ? p.status : existing.status;

    let imagesJson = existing.images_json;
    if (Array.isArray(p.images) && p.images.length > 0) {
      const safeImages = p.images
        .map((img: { src?: string; alt?: string; label?: string }, idx: number) => {
          const src = sanitizeSafeUrl(img?.src);
          if (!src) return null;
          return {
            src,
            alt: String(img?.alt ?? name).trim() || name,
            label: String(img?.label ?? (idx === 0 ? 'Front View' : `Angle ${idx + 1}`)).trim(),
          };
        })
        .filter((x: unknown): x is { src: string; alt: string; label: string } => x !== null);
      if (safeImages.length > 0) {
        imagesJson = JSON.stringify(safeImages);
      }
    }

    const catRow = db
      .prepare('SELECT id FROM categories WHERE name = ?')
      .get(primaryCategory) as { id: number } | undefined;

    const existingCats = parseJsonSafely<string[]>(existing.categories_json, [primaryCategory]);
    const nextCats = existingCats.includes(primaryCategory)
      ? existingCats
      : [primaryCategory, ...existingCats.filter((c) => c !== existing.primary_category)];

    const updated = db
      .prepare(`
        UPDATE products
        SET name = ?, tagline = ?, short_description = ?, description = ?,
            price = ?, discount_price = ?, compare_at_price = ?,
            category_id = ?, primary_category = ?, categories_json = ?,
            stock = ?, featured = ?, status = ?, images_json = ?,
            updated_at = datetime('now')
        WHERE id = ?
        RETURNING *
      `)
      .get(
        name,
        shortDescription,
        shortDescription,
        description,
        price,
        discountPrice,
        discountPrice ? price : null,
        catRow?.id ?? existing.category_id,
        primaryCategory,
        JSON.stringify(nextCats),
        stock,
        featured,
        status,
        imagesJson,
        id
      ) as unknown as DbProductRow;

    res.json({ product: mapProductRow(updated) });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id ?? '').trim();
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // Orders Management
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json({ orders: getOrdersWithItems() });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status ?? '');
    if (!VALID_ORDER_STATUSES.includes(status as (typeof VALID_ORDER_STATUSES)[number])) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const updated = db
      .prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ? RETURNING id")
      .get(status, id) as { id: number } | undefined;
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const [order] = getOrdersWithItems('WHERE id = ?', [id]);
    res.json({ order });
  });

  app.delete('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }
    db.prepare('DELETE FROM orders WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  app.delete('/api/admin/orders', requireAdmin, (_req, res) => {
    try {
      db.exec('BEGIN');
      db.prepare('DELETE FROM order_items').run();
      db.prepare('DELETE FROM orders').run();
      db.exec('COMMIT');
      res.json({ ok: true, orders: [] });
    } catch (error) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      console.error('Clear orders error:', error);
      res.status(500).json({ error: 'Failed to clear orders.' });
    }
  });

  app.delete('/api/admin/visitors', requireAdmin, (_req, res) => {
    try {
      db.prepare('DELETE FROM visitors').run();
      res.json({ ok: true });
    } catch (error) {
      console.error('Clear visitors error:', error);
      res.status(500).json({ error: 'Failed to clear visitor records.' });
    }
  });

  // Customers Management
  app.get('/api/admin/customers', requireAdmin, (_req, res) => {
    const customers = db
      .prepare('SELECT * FROM customers ORDER BY datetime(updated_at) DESC, id DESC')
      .all() as Array<{
      id: number;
      name: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      state: string;
      postal_code: string;
      created_at: string;
    }>;

    const allOrders = getOrdersWithItems();

    const enriched = customers.map((c) => {
      const custOrders = allOrders.filter(
        (o) => o.customerId === c.id || o.email.toLowerCase() === c.email.toLowerCase()
      );
      const totalSpent = custOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.total, 0);
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        address: c.address,
        city: c.city,
        state: c.state,
        postalCode: c.postal_code,
        createdAt: c.created_at,
        orderCount: custOrders.length,
        totalSpent,
        orders: custOrders,
      };
    });

    res.json({ customers: enriched });
  });

  // Store Settings & Contact Messages
  app.get('/api/admin/settings', requireAdmin, (_req, res) => {
    res.json({ settings: getStoreSettingsMap() });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const allowedKeys = [
      'store_name',
      'scanner_enabled',
      'scanner_qr_image',
      'upi_enabled',
      'cod_enabled',
      'upi_id',
      'upi_merchant_name',
      'free_shipping_threshold',
      'standard_shipping_fee',
      'phone',
      'email',
      'address',
    ];
    const body = req.body ?? {};
    const upsert = db.prepare(`
      INSERT INTO store_settings (key, value, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `);

    for (const key of allowedKeys) {
      if (body[key] !== undefined) {
        const val =
          key === 'scanner_qr_image'
            ? sanitizeSafeUrl(String(body[key]))
            : String(body[key]).trim();
        upsert.run(key, val);
      }
    }
    res.json({ settings: getStoreSettingsMap() });
  });

  app.get('/api/admin/messages', requireAdmin, (_req, res) => {
    const messages = db
      .prepare('SELECT * FROM contact_messages ORDER BY datetime(created_at) DESC')
      .all();
    res.json({ messages });
  });

  // ==================== VITE / STATIC SERVING ====================
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env['PORT'] ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Infinity Eyewear full-stack server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
