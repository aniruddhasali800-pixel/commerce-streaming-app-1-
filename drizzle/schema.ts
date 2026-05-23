import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  varchar,
  timestamp,
  decimal,
  boolean,
  json,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).unique(),
  /** Email address for email/password authentication */
  email: varchar("email", { length: 320 }).unique(),
  /** Password hash for email/password authentication */
  passwordHash: varchar("passwordHash", { length: 255 }),
  /** Email verification status */
  emailVerified: boolean("emailVerified").default(false).notNull(),
  name: text("name"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "vendor", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Extended user profile for platform roles (User, Vendor, Admin)
 * Stores role-specific information beyond base OAuth user
 */
export const userProfiles = mysqlTable(
  "userProfiles",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull().unique(),
    role: mysqlEnum("role", ["user", "vendor", "admin"]).notNull(),
    phoneNumber: varchar("phoneNumber", { length: 20 }),
    profilePicture: varchar("profilePicture", { length: 500 }),
    bio: text("bio"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_userId").on(table.userId)]
);

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

/**
 * Vendor profile with business information and verification status
 */
export const vendors = mysqlTable(
  "vendors",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull().unique(),
    businessName: varchar("businessName", { length: 255 }).notNull(),
    businessType: varchar("businessType", { length: 100 }),
    businessRegistration: varchar("businessRegistration", { length: 255 }),
    businessDocument: varchar("businessDocument", { length: 500 }),
    bankAccountName: varchar("bankAccountName", { length: 255 }),
    bankAccountNumber: varchar("bankAccountNumber", { length: 50 }),
    bankCode: varchar("bankCode", { length: 20 }),
    status: mysqlEnum("status", ["pending", "approved", "blocked", "suspended"]).default("pending").notNull(),
    verificationStatus: mysqlEnum("verificationStatus", ["unverified", "verified", "rejected"]).default("unverified").notNull(),
    twoFactorEnabled: boolean("twoFactorEnabled").default(false).notNull(),
    twoFactorSecret: varchar("twoFactorSecret", { length: 255 }),
    rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
    totalReviews: int("totalReviews").default(0),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    approvedAt: timestamp("approvedAt"),
  },
  (table) => [index("idx_userId").on(table.userId), index("idx_status").on(table.status)]
);

export type Vendor = typeof vendors.$inferSelect;
export type InsertVendor = typeof vendors.$inferInsert;

/**
 * Products table for vendor listings
 */
export const products = mysqlTable(
  "products",
  {
    id: int("id").autoincrement().primaryKey(),
    vendorId: int("vendorId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 100 }).notNull(),
    price: varchar("price", { length: 20 }).notNull(),
    discountPercentage: varchar("discountPercentage", { length: 10 }),
    discountedPrice: varchar("discountedPrice", { length: 20 }),
    stock: int("stock").default(0).notNull(),
    images: json("images"),
    rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
    totalReviews: int("totalReviews").default(0),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_vendorId").on(table.vendorId), index("idx_category").on(table.category)]
);

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Shopping cart items
 */
export const cartItems = mysqlTable(
  "cartItems",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    productId: int("productId").notNull(),
    quantity: int("quantity").default(1).notNull(),
    addedAt: timestamp("addedAt").defaultNow().notNull(),
  },
  (table) => [index("idx_userId").on(table.userId), index("idx_productId").on(table.productId)]
);

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;

/**
 * Orders table
 */
export const orders = mysqlTable(
  "orders",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    vendorId: int("vendorId").notNull(),
    orderNumber: varchar("orderNumber", { length: 50 }).unique().notNull(),
    status: mysqlEnum("status", ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"]).default("pending").notNull(),
    paymentStatus: mysqlEnum("paymentStatus", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
    subtotal: varchar("subtotal", { length: 20 }).notNull(),
    shippingCost: varchar("shippingCost", { length: 20 }).notNull(),
    tax: varchar("tax", { length: 20 }).notNull(),
    discountAmount: varchar("discountAmount", { length: 20 }).notNull(),
    totalAmount: varchar("totalAmount", { length: 20 }).notNull(),
    couponCode: varchar("couponCode", { length: 50 }),
    shippingAddress: json("shippingAddress"),
    items: json("items"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    deliveredAt: timestamp("deliveredAt"),
  },
  (table) => [index("idx_userId").on(table.userId), index("idx_vendorId").on(table.vendorId), index("idx_status").on(table.status)]
);

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * Movies table
 */
export const movies = mysqlTable(
  "movies",
  {
    id: int("id").autoincrement().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    genre: varchar("genre", { length: 100 }).notNull(),
    releaseYear: int("releaseYear"),
    duration: int("duration"),
    posterUrl: varchar("posterUrl", { length: 500 }).notNull(),
    videoUrl: varchar("videoUrl", { length: 500 }).notNull(),
    cast: json("cast"),
    director: varchar("director", { length: 255 }),
    uploadedBy: int("uploadedBy").notNull(),
    rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
    totalReviews: int("totalReviews").default(0),
    viewCount: int("viewCount").default(0),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_genre").on(table.genre), index("idx_uploadedBy").on(table.uploadedBy)]
);

export type Movie = typeof movies.$inferSelect;
export type InsertMovie = typeof movies.$inferInsert;

/**
 * Watch history for movies
 */
export const watchHistory = mysqlTable(
  "watchHistory",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    movieId: int("movieId").notNull(),
    watchDuration: int("watchDuration"),
    totalDuration: int("totalDuration"),
    completed: boolean("completed").default(false).notNull(),
    watchedAt: timestamp("watchedAt").defaultNow().notNull(),
  },
  (table) => [index("idx_userId").on(table.userId), index("idx_movieId").on(table.movieId)]
);

export type WatchHistory = typeof watchHistory.$inferSelect;
export type InsertWatchHistory = typeof watchHistory.$inferInsert;

/**
 * Movie watchlist
 */
export const watchlist = mysqlTable(
  "watchlist",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    movieId: int("movieId").notNull(),
    addedAt: timestamp("addedAt").defaultNow().notNull(),
  },
  (table) => [index("idx_userId").on(table.userId), index("idx_movieId").on(table.movieId)]
);

export type Watchlist = typeof watchlist.$inferSelect;
export type InsertWatchlist = typeof watchlist.$inferInsert;

/**
 * Coupons table
 */
export const coupons = mysqlTable(
  "coupons",
  {
    id: int("id").autoincrement().primaryKey(),
    code: varchar("code", { length: 50 }).unique().notNull(),
    discountType: mysqlEnum("discountType", ["percentage", "fixed"]).notNull(),
    discountValue: varchar("discountValue", { length: 20 }).notNull(),
    maxDiscount: varchar("maxDiscount", { length: 20 }),
    minOrderAmount: varchar("minOrderAmount", { length: 20 }),
    usageLimit: int("usageLimit"),
    usageCount: int("usageCount").default(0).notNull(),
    couponType: mysqlEnum("couponType", ["admin", "vendor"]).default("admin").notNull(),
    vendorId: int("vendorId"),
    createdBy: int("createdBy").notNull(),
    expiryDate: timestamp("expiryDate"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_code").on(table.code), index("idx_vendorId").on(table.vendorId)]
);

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;

/**
 * Commission tracking table
 */
export const commissions = mysqlTable(
  "commissions",
  {
    id: int("id").autoincrement().primaryKey(),
    vendorId: int("vendorId").notNull(),
    orderId: int("orderId").notNull(),
    orderAmount: varchar("orderAmount", { length: 20 }).notNull(),
    commissionPercentage: varchar("commissionPercentage", { length: 10 }).notNull(),
    commissionAmount: varchar("commissionAmount", { length: 20 }).notNull(),
    status: mysqlEnum("status", ["pending", "paid", "refunded"]).default("pending").notNull(),
    paidAt: timestamp("paidAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_vendorId").on(table.vendorId), index("idx_orderId").on(table.orderId)]
);

export type Commission = typeof commissions.$inferSelect;
export type InsertCommission = typeof commissions.$inferInsert;

/**
 * Product reviews
 */
export const reviews = mysqlTable(
  "reviews",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("productId").notNull(),
    userId: int("userId").notNull(),
    rating: int("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_productId").on(table.productId), index("idx_userId").on(table.userId)]
);

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

/**
 * User addresses
 */
export const addresses = mysqlTable(
  "addresses",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    label: varchar("label", { length: 50 }),
    fullName: varchar("fullName", { length: 255 }).notNull(),
    phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
    street: varchar("street", { length: 255 }).notNull(),
    city: varchar("city", { length: 100 }).notNull(),
    state: varchar("state", { length: 100 }),
    postalCode: varchar("postalCode", { length: 20 }).notNull(),
    country: varchar("country", { length: 100 }).notNull(),
    isDefault: boolean("isDefault").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_userId").on(table.userId)]
);

export type Address = typeof addresses.$inferSelect;
export type InsertAddress = typeof addresses.$inferInsert;

/**
 * Payment methods
 */
export const paymentMethods = mysqlTable(
  "paymentMethods",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    type: mysqlEnum("type", ["credit_card", "debit_card", "wallet", "upi"]).notNull(),
    cardLast4: varchar("cardLast4", { length: 4 }),
    cardBrand: varchar("cardBrand", { length: 50 }),
    expiryMonth: int("expiryMonth"),
    expiryYear: int("expiryYear"),
    isDefault: boolean("isDefault").default(false).notNull(),
    stripePaymentMethodId: varchar("stripePaymentMethodId", { length: 255 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_userId").on(table.userId)]
);

export type PaymentMethod = typeof paymentMethods.$inferSelect;
export type InsertPaymentMethod = typeof paymentMethods.$inferInsert;

/**
 * Transactions table
 */
export const transactions = mysqlTable(
  "transactions",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    orderId: int("orderId"),
    amount: varchar("amount", { length: 20 }).notNull(),
    type: mysqlEnum("type", ["payment", "refund", "payout"]).notNull(),
    status: mysqlEnum("status", ["pending", "completed", "failed"]).default("pending").notNull(),
    paymentMethodId: int("paymentMethodId"),
    transactionId: varchar("transactionId", { length: 255 }).unique(),
    description: text("description"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("idx_userId").on(table.userId), index("idx_orderId").on(table.orderId)]
);

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;
