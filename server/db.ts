import { eq, and, or, desc, asc, gte, lte, like, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  userProfiles,
  InsertUserProfile,
  vendors,
  InsertVendor,
  products,
  InsertProduct,
  orders,
  InsertOrder,
  cartItems,
  InsertCartItem,
  movies,
  InsertMovie,
  watchHistory,
  InsertWatchHistory,
  watchlist,
  InsertWatchlist,
  coupons,
  InsertCoupon,
  commissions,
  InsertCommission,
  reviews,
  InsertReview,
  addresses,
  InsertAddress,
  paymentMethods,
  InsertPaymentMethod,
  transactions,
  InsertTransaction,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ USER PROFILE FUNCTIONS ============

export async function createUserProfile(data: InsertUserProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(userProfiles).values(data);
}

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ VENDOR FUNCTIONS ============

export async function createVendor(data: InsertVendor) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(vendors).values(data);
  return 1; // Return ID after insert
}

export async function getVendorByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(vendors).where(eq(vendors.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getVendor(vendorId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(vendors).where(eq(vendors.id, vendorId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPendingVendors() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vendors).where(eq(vendors.status, "pending"));
}

export async function updateVendorStatus(vendorId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(vendors).set({ status: status as any, approvedAt: new Date() }).where(eq(vendors.id, vendorId));
}

// ============ PRODUCT FUNCTIONS ============

export async function createProduct(data: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(products).values(data);
  return 1; // Return ID after insert
}

export async function getProduct(productId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, productId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getVendorProducts(vendorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).where(eq(products.vendorId, vendorId));
}

export async function searchProducts(query: string, category?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [like(products.name, `%${query}%`)];
  if (category) conditions.push(eq(products.category, category));
  return db.select().from(products).where(and(...conditions));
}

export async function updateProduct(productId: number, data: Partial<any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(products).set(data).where(eq(products.id, productId));
}

export async function deleteProduct(productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(products).where(eq(products.id, productId));
}

// ============ CART FUNCTIONS ============

export async function addToCart(userId: number, productId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(cartItems).where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId))).limit(1);
  if (existing.length > 0) {
    await db.update(cartItems).set({ quantity: existing[0].quantity + quantity }).where(eq(cartItems.id, existing[0].id));
  } else {
    await db.insert(cartItems).values({ userId, productId, quantity });
  }
}

export async function getCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cartItems).where(eq(cartItems.userId, userId));
}

export async function removeFromCart(cartItemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
}

export async function clearCart(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(cartItems).where(eq(cartItems.userId, userId));
}

// ============ ORDER FUNCTIONS ============

export async function createOrder(data: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(orders).values(data);
  return 1; // Return ID after insert
}

export async function getOrder(orderId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function getVendorOrders(vendorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.vendorId, vendorId)).orderBy(desc(orders.createdAt));
}

export async function updateOrderStatus(orderId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set({ status: status as any }).where(eq(orders.id, orderId));
}

export async function updateOrderPaymentStatus(orderId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set({ paymentStatus: status as any }).where(eq(orders.id, orderId));
}

// ============ MOVIE FUNCTIONS ============

export async function createMovie(data: InsertMovie) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(movies).values(data);
  return 1; // Return ID after insert
}

export async function getMovie(movieId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(movies).where(eq(movies.id, movieId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllMovies() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(movies).orderBy(desc(movies.createdAt));
}

export async function searchMovies(query: string, genre?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [like(movies.title, `%${query}%`)];
  if (genre) conditions.push(eq(movies.genre, genre));
  return db.select().from(movies).where(and(...conditions));
}

// ============ WATCH HISTORY FUNCTIONS ============

export async function addWatchHistory(data: InsertWatchHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(watchHistory).values(data);
}

export async function getUserWatchHistory(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(watchHistory).where(eq(watchHistory.userId, userId)).orderBy(desc(watchHistory.watchedAt));
}

// ============ WATCHLIST FUNCTIONS ============

export async function addToWatchlist(userId: number, movieId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(watchlist).where(and(eq(watchlist.userId, userId), eq(watchlist.movieId, movieId))).limit(1);
  if (existing.length === 0) {
    await db.insert(watchlist).values({ userId, movieId });
  }
}

export async function getUserWatchlist(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(watchlist).where(eq(watchlist.userId, userId)).orderBy(desc(watchlist.addedAt));
}

export async function removeFromWatchlist(userId: number, movieId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(watchlist).where(and(eq(watchlist.userId, userId), eq(watchlist.movieId, movieId)));
}

// ============ COUPON FUNCTIONS ============

export async function createCoupon(data: InsertCoupon) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(coupons).values(data);
  return 1; // Return ID after insert
}

export async function getCouponByCode(code: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(coupons).where(eq(coupons.code, code)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getVendorCoupons(vendorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(coupons).where(and(eq(coupons.vendorId, vendorId), eq(coupons.couponType, "vendor")));
}

// ============ COMMISSION FUNCTIONS ============

export async function createCommission(data: InsertCommission) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(commissions).values(data);
  return 1; // Return ID after insert
}

export async function getVendorCommissions(vendorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(commissions).where(eq(commissions.vendorId, vendorId)).orderBy(desc(commissions.createdAt));
}

export async function getTotalCommissionsEarned() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select().from(commissions).where(eq(commissions.status, "paid"));
  return result.reduce((sum, c) => sum + parseFloat(c.commissionAmount.toString()), 0);
}

// ============ REVIEW FUNCTIONS ============

export async function createReview(data: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(reviews).values(data);
  return 1; // Return ID after insert
}

export async function getProductReviews(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reviews).where(eq(reviews.productId, productId)).orderBy(desc(reviews.createdAt));
}

// ============ ADDRESS FUNCTIONS ============

export async function createAddress(data: InsertAddress) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(addresses).values(data);
  return 1; // Return ID after insert
}

export async function getUserAddresses(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(addresses).where(eq(addresses.userId, userId));
}

export async function updateAddress(addressId: number, data: Partial<any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(addresses).set(data).where(eq(addresses.id, addressId));
}

// ============ PAYMENT METHOD FUNCTIONS ============

export async function createPaymentMethod(data: InsertPaymentMethod) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(paymentMethods).values(data);
  return 1; // Return ID after insert
}

export async function getUserPaymentMethods(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paymentMethods).where(eq(paymentMethods.userId, userId));
}

// ============ TRANSACTION FUNCTIONS ============

export async function createTransaction(data: InsertTransaction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(transactions).values(data);
  return 1; // Return ID after insert
}

export async function getUserTransactions(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.createdAt));
}


// ============ EMAIL/PASSWORD AUTHENTICATION FUNCTIONS ============

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUser(data: InsertUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Generate a unique openId if not provided
  const openId = data.openId || `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  await db.insert(users).values({
    ...data,
    openId,
  });
  
  const user = await getUserByEmail(data.email!);
  return user;
}

export async function updateUser(userId: number, data: Partial<any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set(data).where(eq(users.id, userId));
}
