-- ============================================================================
-- CoffeeVerse Specialty Roastery & CMS — Complete Relational SQL Schema
-- Dialect: PostgreSQL 15+ (Compatible with Cloud SQL / Supabase / Standard PG)
-- Mirrors every entity stored in Firebase Firestore (`firebase-blueprint.json`)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. USERS & ADMIN ACL
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    uid             TEXT PRIMARY KEY,
    name            VARCHAR(120) NOT NULL,
    email           VARCHAR(200) NOT NULL UNIQUE,
    phone           VARCHAR(40),
    avatar          TEXT,
    role            VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    tier            VARCHAR(40) NOT NULL DEFAULT 'Bronze',
    reward_points   INTEGER NOT NULL DEFAULT 0 CHECK (reward_points >= 0),
    status          VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended', 'Banned')),
    bio             VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_addresses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_uid        TEXT NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
    label           VARCHAR(60) NOT NULL,
    recipient_name  VARCHAR(120) NOT NULL,
    phone           VARCHAR(40) NOT NULL,
    street          TEXT NOT NULL,
    city            VARCHAR(100) NOT NULL,
    province        VARCHAR(100) NOT NULL,
    postal_code     VARCHAR(20),
    is_default      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admins (
    uid             TEXT PRIMARY KEY REFERENCES users(uid) ON DELETE CASCADE,
    email           VARCHAR(200) NOT NULL UNIQUE,
    granted_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. CATALOG: CATEGORIES & PRODUCTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id              TEXT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    slug            VARCHAR(80) NOT NULL UNIQUE,
    description     TEXT,
    image_url       TEXT,
    sort_order      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
    id              TEXT PRIMARY KEY,
    name            VARCHAR(160) NOT NULL,
    slug            VARCHAR(160) NOT NULL UNIQUE,
    brand           VARCHAR(100) NOT NULL DEFAULT 'CoffeeVerse',
    category_slug   VARCHAR(80) NOT NULL REFERENCES categories(slug) ON UPDATE CASCADE,
    price           NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    discount_price  NUMERIC(12, 2) CHECK (discount_price IS NULL OR discount_price >= 0),
    stock           INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    rating          NUMERIC(3, 2) NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    review_count    INTEGER NOT NULL DEFAULT 0 CHECK (review_count >= 0),
    description     TEXT,
    thumbnail       TEXT,
    origin          VARCHAR(160),
    roast_level     VARCHAR(60),
    taste_notes     TEXT[] NOT NULL DEFAULT '{}',
    is_best_seller  BOOLEAN NOT NULL DEFAULT FALSE,
    is_flash_sale   BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_slug);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_best_seller, is_flash_sale);

-- ----------------------------------------------------------------------------
-- 3. ORDERS & ORDER ITEMS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS coupons (
    id              TEXT PRIMARY KEY,
    code            VARCHAR(40) NOT NULL UNIQUE,
    discount_type   VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    value           NUMERIC(12, 2) NOT NULL CHECK (value >= 0),
    min_order       NUMERIC(12, 2) NOT NULL DEFAULT 0,
    max_discount    NUMERIC(12, 2),
    description     VARCHAR(400),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id               TEXT PRIMARY KEY,
    order_number     VARCHAR(64) NOT NULL UNIQUE,
    user_uid         TEXT NOT NULL REFERENCES users(uid) ON DELETE RESTRICT,
    coupon_code      VARCHAR(40) REFERENCES coupons(code) ON UPDATE CASCADE,
    status           VARCHAR(20) NOT NULL DEFAULT 'Pending'
                     CHECK (status IN ('Pending', 'Confirmed', 'Brewing', 'On Delivery', 'Completed', 'Cancelled')),
    subtotal         NUMERIC(12, 2) NOT NULL DEFAULT 0,
    discount         NUMERIC(12, 2) NOT NULL DEFAULT 0,
    shipping_fee     NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total_amount     NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    payment_method   VARCHAR(80),
    delivery_address TEXT,
    item_count       INTEGER NOT NULL DEFAULT 1,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id      TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    product_name    VARCHAR(160) NOT NULL,
    unit_price      NUMERIC(12, 2) NOT NULL,
    quantity        INTEGER NOT NULL CHECK (quantity > 0),
    grind_size      VARCHAR(60),
    milk_option     VARCHAR(60),
    sweetness       VARCHAR(40)
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_uid, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. REVIEWS & NEWSLETTER
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
    id              TEXT PRIMARY KEY,
    product_id      TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_uid        TEXT NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
    user_name       VARCHAR(120) NOT NULL,
    rating          NUMERIC(2, 1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment         VARCHAR(1500) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id              TEXT PRIMARY KEY,
    email           VARCHAR(200) NOT NULL UNIQUE,
    source          VARCHAR(80) DEFAULT 'footer',
    subscribed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. CMS: FAQ, STORES, OUR STORY, BLOG & GUIDES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS faqs (
    id              TEXT PRIMARY KEY,
    category        VARCHAR(80) NOT NULL,
    question        VARCHAR(300) NOT NULL,
    answer          TEXT NOT NULL,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'Published' CHECK (status IN ('Draft', 'Published', 'Hidden')),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stores (
    id              TEXT PRIMARY KEY,
    name            VARCHAR(160) NOT NULL,
    photo           TEXT,
    address         TEXT NOT NULL,
    city            VARCHAR(100) NOT NULL,
    province        VARCHAR(100),
    hours           VARCHAR(120) NOT NULL,
    phone           VARCHAR(50),
    whatsapp        VARCHAR(50),
    description     TEXT,
    is_drive_thru   BOOLEAN NOT NULL DEFAULT FALSE,
    has_seating     BOOLEAN NOT NULL DEFAULT TRUE,
    status          VARCHAR(20) NOT NULL DEFAULT 'Published' CHECK (status IN ('Draft', 'Published', 'Hidden')),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stories (
    id              TEXT PRIMARY KEY,
    year            INTEGER NOT NULL CHECK (year >= 1900 AND year <= 2100),
    title           VARCHAR(160) NOT NULL,
    subtitle        VARCHAR(200) NOT NULL,
    content         TEXT NOT NULL,
    photo           TEXT,
    video_url       TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'Published' CHECK (status IN ('Draft', 'Published', 'Hidden')),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS blog_posts (
    id                TEXT PRIMARY KEY,
    title             VARCHAR(200) NOT NULL,
    slug              VARCHAR(200) NOT NULL UNIQUE,
    category          VARCHAR(80) NOT NULL,
    author            VARCHAR(120) NOT NULL,
    summary           VARCHAR(600),
    content           TEXT NOT NULL,
    cover_image       TEXT,
    read_time_minutes INTEGER NOT NULL DEFAULT 5,
    tags              TEXT[] NOT NULL DEFAULT '{}',
    is_pinned         BOOLEAN NOT NULL DEFAULT FALSE,
    is_featured_guide BOOLEAN NOT NULL DEFAULT FALSE,
    status            VARCHAR(20) NOT NULL DEFAULT 'Published' CHECK (status IN ('Draft', 'Published')),
    published_at      VARCHAR(80),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 6. AI BARISTA CONVERSATION HISTORY & AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_chat_messages (
    id               TEXT PRIMARY KEY,
    user_uid         TEXT NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
    role             VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    content          TEXT NOT NULL,
    recommended_ids  TEXT[] NOT NULL DEFAULT '{}',
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_chats_user ON ai_chat_messages(user_uid, created_at ASC);

CREATE TABLE IF NOT EXISTS cms_audit_logs (
    id              TEXT PRIMARY KEY,
    admin_uid       TEXT NOT NULL REFERENCES users(uid) ON DELETE RESTRICT,
    admin_email     VARCHAR(200) NOT NULL,
    action          VARCHAR(100) NOT NULL,
    details         VARCHAR(1000) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. REPORTING VIEWS FOR ADMIN ANALYTICS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_sales_summary AS
SELECT
    DATE_TRUNC('day', created_at) AS sale_day,
    COUNT(*) AS order_count,
    COALESCE(SUM(total_amount), 0) AS gross_revenue,
    COALESCE(AVG(total_amount), 0) AS avg_order_value
FROM orders
WHERE status <> 'Cancelled'
GROUP BY DATE_TRUNC('day', created_at)
ORDER BY sale_day DESC;

CREATE OR REPLACE VIEW v_top_products AS
SELECT
    p.id,
    p.name,
    p.category_slug,
    p.price,
    COALESCE(SUM(oi.quantity), 0) AS units_sold,
    COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS revenue
FROM products p
LEFT JOIN order_items oi ON oi.product_id = p.id
LEFT JOIN orders o ON o.id = oi.order_id AND o.status <> 'Cancelled'
GROUP BY p.id, p.name, p.category_slug, p.price
ORDER BY units_sold DESC;

-- ----------------------------------------------------------------------------
-- 8. INITIAL SEED DATA (IDEMPOTENT)
-- ----------------------------------------------------------------------------
INSERT INTO categories (id, name, slug, sort_order) VALUES
    ('cat-1', 'Espresso', 'espresso', 1),
    ('cat-2', 'Latte', 'latte', 2),
    ('cat-3', 'Cold Brew & Nitro', 'cold-brew', 3),
    ('cat-4', 'Manual Brew V60', 'manual-brew', 4),
    ('cat-5', 'Single Origin Beans', 'beans', 5),
    ('cat-6', 'Drip Bag', 'drip-bag', 6),
    ('cat-7', 'Brewing Equipment', 'equipment', 7)
ON CONFLICT (slug) DO NOTHING;
