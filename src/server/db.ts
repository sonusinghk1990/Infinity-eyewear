import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  CATEGORY_DETAILS,
  COMPANY_INFO,
  HERO_SLIDES,
  INITIAL_REVIEWS,
  PRODUCTS,
} from '../data/products.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'infinity.db');

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    subtitle TEXT NOT NULL DEFAULT '',
    frame_count_label TEXT NOT NULL DEFAULT 'Optical Frames',
    image_url TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS banners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    kicker TEXT NOT NULL DEFAULT 'SAND PETER · SIGNATURE OPTICAL FRAMES',
    button_text TEXT NOT NULL DEFAULT 'Shop Spectacle Frames',
    button_link TEXT NOT NULL DEFAULT '/shop',
    image_url TEXT NOT NULL,
    image_alt TEXT NOT NULL DEFAULT 'Sand Peter optical spectacle frames',
    layout TEXT NOT NULL DEFAULT 'overlay',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT NOT NULL UNIQUE,
    brand TEXT NOT NULL DEFAULT 'SAND PETER',
    name TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    short_description TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    price REAL NOT NULL,
    discount_price REAL,
    compare_at_price REAL,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    primary_category TEXT NOT NULL,
    categories_json TEXT NOT NULL DEFAULT '[]',
    stock INTEGER NOT NULL DEFAULT 15,
    featured INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Active',
    availability TEXT NOT NULL DEFAULT 'In Stock',
    colors_json TEXT NOT NULL DEFAULT '[]',
    specs_json TEXT NOT NULL DEFAULT '{}',
    images_json TEXT NOT NULL DEFAULT '[]',
    rating REAL NOT NULL DEFAULT 4.8,
    review_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT '',
    postal_code TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT NOT NULL UNIQUE,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT '',
    postal_code TEXT NOT NULL,
    subtotal REAL NOT NULL,
    shipping REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    payment_method TEXT NOT NULL DEFAULT 'Google Pay / UPI',
    upi_link TEXT NOT NULL DEFAULT '',
    payment_screenshot TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    sku TEXT NOT NULL,
    color_name TEXT NOT NULL,
    unit_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    image_src TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    color_name TEXT NOT NULL,
    color_hex TEXT NOT NULL DEFAULT '#111111',
    color_filter TEXT,
    quantity INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(session_id, product_id, color_name)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    author TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'India',
    rating INTEGER NOT NULL,
    title TEXT NOT NULL,
    comment TEXT NOT NULL,
    date TEXT NOT NULL,
    verified_purchase INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS visitors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_token TEXT NOT NULL UNIQUE,
    page_views INTEGER NOT NULL DEFAULT 1,
    first_seen TEXT NOT NULL DEFAULT (datetime('now')),
    last_seen TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const orderCols = db.prepare('PRAGMA table_info(orders)').all() as Array<{ name: string }>;
if (!orderCols.some((c) => c.name === 'payment_screenshot')) {
  db.exec("ALTER TABLE orders ADD COLUMN payment_screenshot TEXT NOT NULL DEFAULT ''");
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function seedDatabaseIfNeeded(): void {
  const catCountRow = db.prepare('SELECT COUNT(*) AS cnt FROM categories').get() as { cnt: number };
  if (catCountRow.cnt === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (name, slug, subtitle, frame_count_label, image_url, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);
    CATEGORY_DETAILS.forEach((cat, idx) => {
      insertCat.run(
        cat.name,
        slugify(cat.name),
        cat.subtitle,
        cat.frameCountLabel,
        cat.image,
        idx + 1
      );
    });
  }

  const bannerCountRow = db.prepare('SELECT COUNT(*) AS cnt FROM banners').get() as { cnt: number };
  if (bannerCountRow.cnt === 0) {
    const insertBanner = db.prepare(`
      INSERT INTO banners (title, description, kicker, button_text, button_link, image_url, image_alt, layout, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    HERO_SLIDES.forEach((slide, idx) => {
      const targetLink =
        slide.targetCategory === 'All'
          ? '/shop'
          : `/shop?category=${encodeURIComponent(slide.targetCategory)}`;
      insertBanner.run(
        slide.headline,
        slide.subheadline,
        slide.kicker,
        slide.ctaLabel,
        targetLink,
        slide.image,
        slide.imageAlt,
        slide.layout,
        idx + 1
      );
    });
  }

  const productCountRow = db.prepare('SELECT COUNT(*) AS cnt FROM products').get() as { cnt: number };
  if (productCountRow.cnt === 0) {
    const getCatId = db.prepare('SELECT id FROM categories WHERE name = ?');
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, sku, brand, name, tagline, short_description, description,
        price, discount_price, compare_at_price, category_id, primary_category,
        categories_json, stock, featured, status, availability,
        colors_json, specs_json, images_json, rating, review_count, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?, ?, ?, ?, ?, ?, datetime('now', ?))
    `);

    PRODUCTS.forEach((p, idx) => {
      const catRow = getCatId.get(p.primaryCategory) as { id: number } | undefined;
      const regularPrice = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : p.price;
      const discountPrice = p.compareAtPrice && p.compareAtPrice > p.price ? p.price : null;
      const stock = p.availability === 'Limited Run' ? 7 : 22;

      insertProduct.run(
        p.id,
        p.sku,
        p.brand,
        p.name,
        p.tagline,
        p.tagline,
        p.description,
        regularPrice,
        discountPrice,
        p.compareAtPrice ?? null,
        catRow?.id ?? null,
        p.primaryCategory,
        JSON.stringify(p.categories),
        stock,
        p.featured ? 1 : 0,
        p.availability,
        JSON.stringify(p.colors),
        JSON.stringify(p.specs),
        JSON.stringify(p.images),
        p.rating,
        p.reviewCount,
        `-${(PRODUCTS.length - idx) * 2} days`
      );
    });
  }

  const reviewCountRow = db.prepare('SELECT COUNT(*) AS cnt FROM reviews').get() as { cnt: number };
  if (reviewCountRow.cnt === 0) {
    const insertReview = db.prepare(`
      INSERT INTO reviews (id, product_id, author, city, rating, title, comment, date, verified_purchase)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of INITIAL_REVIEWS) {
      insertReview.run(
        r.id,
        r.productId,
        r.author,
        r.city,
        r.rating,
        r.title,
        r.comment,
        r.date,
        r.verifiedPurchase ? 1 : 0
      );
    }
  }

  const settingsCountRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM store_settings')
    .get() as { cnt: number };
  if (settingsCountRow.cnt === 0) {
    const insertSetting = db.prepare(
      'INSERT INTO store_settings (key, value) VALUES (?, ?)'
    );
    const defaults: Record<string, string> = {
      store_name: COMPANY_INFO.companyName,
      upi_enabled: 'true',
      cod_enabled: 'true',
      upi_id: COMPANY_INFO.upiId,
      upi_merchant_name: COMPANY_INFO.upiMerchantName,
      free_shipping_threshold: String(COMPANY_INFO.freeShippingThreshold),
      standard_shipping_fee: String(COMPANY_INFO.standardShippingFee),
      phone: COMPANY_INFO.phone,
      email: COMPANY_INFO.email,
      address: COMPANY_INFO.address,
    };
    for (const [key, value] of Object.entries(defaults)) {
      insertSetting.run(key, value);
    }
  }

}

export function getStoreSettingsMap(): Record<string, string> {
  const rows = db.prepare('SELECT key, value FROM store_settings').all() as Array<{
    key: string;
    value: string;
  }>;
  const out: Record<string, string> = {};
  for (const row of rows) {
    out[row.key] = row.value;
  }
  return out;
}
