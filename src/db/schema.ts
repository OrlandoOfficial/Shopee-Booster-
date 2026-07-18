import { pgTable, serial, text, integer, doublePrecision, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(), // Firebase Auth UID
  username: text("username").notNull().unique(),
  email: text("email").notNull(),
  whatsapp: text("whatsapp"),
  role: text("role", { enum: ["admin", "user"] }).default("user").notNull(),
  balance: doublePrecision("balance").default(0).notNull(),
  referralCode: text("referral_code").notNull().unique(),
  referredBy: text("referred_by"),
  referralBalance: doublePrecision("referral_balance").default(0).notNull(),
  vipType: text("vip_type", { enum: ["Regular", "Silver", "Gold", "Platinum"] }).default("Regular").notNull(),
  vipExpiresAt: timestamp("vip_expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  usernameShopee: text("username_shopee").notNull(),
  liveLink: text("live_link").notNull(),
  views: integer("views").notNull(),
  duration: integer("duration").notNull(), // in minutes
  notes: text("notes"),
  viewPrice: doublePrecision("view_price").notNull(),
  durationPrice: doublePrecision("duration_price").notNull(),
  discountApplied: doublePrecision("discount_applied").notNull(),
  voucherDiscount: doublePrecision("voucher_discount").notNull(),
  adminFee: doublePrecision("admin_fee").notNull(),
  totalPayment: doublePrecision("total_payment").notNull(),
  paymentMethod: text("payment_method", { enum: ["saldo", "qris"] }).notNull(),
  status: text("status").notNull(),
  paymentProofUrl: text("payment_proof_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const topups = pgTable("topups", {
  id: text("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  amount: doublePrecision("amount").notNull(),
  status: text("status").notNull(), // Pending, Proses, Sukses, Gagal
  paymentProofUrl: text("payment_proof_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vipRequests = pgTable("vip_requests", {
  id: text("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  username: text("username").notNull(),
  vipType: text("vip_type", { enum: ["Silver", "Gold", "Platinum"] }).notNull(),
  amount: doublePrecision("amount").notNull(),
  status: text("status").notNull(), // Pending, Sukses, Gagal
  paymentProofUrl: text("payment_proof_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const withdraws = pgTable("withdraws", {
  id: text("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  amount: doublePrecision("amount").notNull(),
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  accountName: text("account_name").notNull(),
  status: text("status").notNull(), // Pending, Proses, Sukses, Gagal
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vouchers = pgTable("vouchers", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  discountType: text("discount_type", { enum: ["percent", "nominal"] }).notNull(),
  value: doublePrecision("value").notNull(),
  minOrder: doublePrecision("min_order").default(0).notNull(),
  maxUses: integer("max_uses").default(1).notNull(),
  usesCount: integer("uses_count").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  expiresAt: timestamp("expires_at"),
});

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  websiteName: text("website_name").notNull(),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  bannerText: text("banner_text"),
  whatsappNumber: text("whatsapp_number"),
  contactEmail: text("contact_email"),
  minWithdraw: doublePrecision("min_withdraw").default(0).notNull(),
  bonusReferral: doublePrecision("bonus_referral").default(0).notNull(),
  minTopUp: doublePrecision("min_top_up").default(0).notNull(),
  maxTopUp: doublePrecision("max_top_up").default(0).notNull(),
  adminFee: doublePrecision("admin_fee").default(0).notNull(),
  pricing: jsonb("pricing").notNull(),
  durationPricing: jsonb("duration_pricing").notNull(),
  vips: jsonb("vips").notNull(),
  qrisList: jsonb("qris_list").notNull(),
  seo: jsonb("seo").notNull(),
  faq: jsonb("faq").notNull(),
  themeColor: jsonb("theme_color").notNull(),
  firebaseVapidKey: text("firebase_vapid_key"),
  footerText: text("footer_text"),
  copyright: text("copyright"),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  topups: many(topups),
  vipRequests: many(vipRequests),
  withdraws: many(withdraws),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));

export const topupsRelations = relations(topups, ({ one }) => ({
  user: one(users, {
    fields: [topups.userId],
    references: [users.id],
  }),
}));

export const vipRequestsRelations = relations(vipRequests, ({ one }) => ({
  user: one(users, {
    fields: [vipRequests.userId],
    references: [users.id],
  }),
}));

export const withdrawsRelations = relations(withdraws, ({ one }) => ({
  user: one(users, {
    fields: [withdraws.userId],
    references: [users.id],
  }),
}));
