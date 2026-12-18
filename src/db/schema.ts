import {
  pgTable, text, integer, boolean, timestamp, jsonb, serial, pgEnum, index, uniqueIndex,
} from "drizzle-orm/pg-core";

// ── better-auth tables (default field names expected by the drizzle adapter) ──
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  // "admin" (backoffice) or "customer" (magic link / Google sign-up). Only the seed creates admins.
  role: text("role").notNull().default("customer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ── Domain ──
export type ColorOption = { name: string; swatch: string };
export type CapacityOption = { name: string; priceDelta: number };

export const paymentMode = pgEnum("payment_mode", ["cod", "mobile_money", "both"]);

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default(""),
  basePrice: integer("base_price").notNull(), // FCFA, 1 unit
  comparePrice: integer("compare_price"), // struck-through price, 1 unit
  extraUnitPrice: integer("extra_unit_price").notNull(), // per unit beyond the largest bundle
  colors: jsonb("colors").$type<ColorOption[]>().notNull(),
  capacities: jsonb("capacities").$type<CapacityOption[]>().notNull(),
  images: jsonb("images").$type<{ src: string; alt: string }[]>().notNull(),
  paymentMode: paymentMode("payment_mode").notNull().default("cod"),
  whatsappNumber: text("whatsapp_number").notNull(),
  announcement: text("announcement").notNull().default(""),
  stock: integer("stock").notNull().default(0),
  active: boolean("active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const bundles = pgTable("bundles", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  qty: integer("qty").notNull(),
  price: integer("price").notNull(), // total FCFA for qty units
  label: text("label").notNull(),
  popular: boolean("popular").notNull().default(false),
}, (t) => [uniqueIndex("bundles_product_qty").on(t.productId, t.qty)]);

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(), // digits only, with country code
  city: text("city").notNull(),
  country: text("country").notNull().default(""),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const couriers = pgTable("couriers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  zone: text("zone").notNull(),
  phone: text("phone").notNull().default(""),
  active: boolean("active").notNull().default(true),
});

export const ORDER_STATUSES = [
  "nouvelle", "a_confirmer", "confirmee", "en_livraison", "livree", "annulee", "injoignable",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const orderStatus = pgEnum("order_status", ORDER_STATUSES);

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  publicId: text("public_id").notNull().unique(), // unguessable id for /commande/[id]
  idempotencyKey: text("idempotency_key").unique(), // one per order form, blocks double submits
  customerId: integer("customer_id").notNull().references(() => customers.id),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }), // signed-in buyer, if any
  // Snapshot per order: a later order with the same phone must not rewrite this delivery's details.
  customerName: text("customer_name").notNull(),
  city: text("city").notNull(),
  productId: integer("product_id").notNull().references(() => products.id),
  color: text("color").notNull(),
  capacity: text("capacity").notNull(),
  qty: integer("qty").notNull(),
  total: integer("total").notNull(),
  status: orderStatus("status").notNull().default("nouvelle"),
  source: text("source").notNull().default("direct"),
  utm: jsonb("utm").$type<Record<string, string>>().notNull().default({}),
  courierId: integer("courier_id").references(() => couriers.id),
  cashCollected: boolean("cash_collected").notNull().default(false),
  internalNote: text("internal_note").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("orders_status").on(t.status), index("orders_created").on(t.createdAt), index("orders_user").on(t.userId)]);

export const orderEvents = pgTable("order_events", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("order_events_order").on(t.orderId)]);

export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  source: text("source").notNull(),
  medium: text("medium").notNull(),
  utm: jsonb("utm").$type<Record<string, string>>().notNull().default({}),
  clicks: integer("clicks").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
