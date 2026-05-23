import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import * as auth from "./_core/auth";

const COOKIE_NAME = "session";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    
    login: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string().min(1) }))
      .mutation(async ({ input }) => {
        try {
          const user = await auth.authenticateUser(input.email, input.password);
          return { 
            success: true, 
            user: { id: user.id, email: user.email, name: user.name, role: user.role } 
          };
        } catch (error: any) {
          throw new Error(error.message || "Authentication failed");
        }
      }),

    signup: publicProcedure
      .input(z.object({ 
        email: z.string().email(), 
        password: z.string().min(6), 
        name: z.string().min(1), 
        role: z.enum(["user", "vendor"]).optional().default("user") 
      }))
      .mutation(async ({ input }) => {
        try {
          const user = await auth.registerUser(input.email, input.password, input.name, input.role);
          return { 
            success: true, 
            user: { id: user?.id, email: user?.email, name: user?.name, role: user?.role } 
          };
        } catch (error: any) {
          throw new Error(error.message || "Registration failed");
        }
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============ USER PROFILE ROUTES ============
  userProfile: router({
    getProfile: protectedProcedure.query(({ ctx }) => {
      return db.getUserProfile(ctx.user.id);
    }),

    createProfile: protectedProcedure
      .input(
        z.object({
          role: z.enum(["user", "vendor", "admin"]),
          phoneNumber: z.string().optional(),
          profilePicture: z.string().optional(),
          bio: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createUserProfile({
          userId: ctx.user.id,
          ...input,
        });
      }),
  }),

  // ============ VENDOR ROUTES ============
  vendor: router({
    register: protectedProcedure
      .input(
        z.object({
          businessName: z.string().min(1),
          businessType: z.string(),
          businessRegistration: z.string(),
          businessDocument: z.string(),
          bankAccountName: z.string(),
          bankAccountNumber: z.string(),
          bankCode: z.string(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createVendor({
          userId: ctx.user.id,
          ...input,
          status: "pending",
          verificationStatus: "unverified",
        });
      }),

    getProfile: protectedProcedure.query(({ ctx }) => {
      return db.getVendorByUserId(ctx.user.id);
    }),

    getPendingVendors: protectedProcedure.query(() => {
      return db.getPendingVendors();
    }),

    approveVendor: protectedProcedure
      .input(z.object({ vendorId: z.number() }))
      .mutation(({ input }) => {
        return db.updateVendorStatus(input.vendorId, "approved");
      }),

    blockVendor: protectedProcedure
      .input(z.object({ vendorId: z.number() }))
      .mutation(({ input }) => {
        return db.updateVendorStatus(input.vendorId, "blocked");
      }),
  }),

  // ============ PRODUCT ROUTES ============
  product: router({
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
          category: z.string(),
          price: z.number().positive(),
          discountPercentage: z.number().optional(),
          stock: z.number().nonnegative(),
          images: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const vendor = await db.getVendorByUserId(ctx.user.id);
        if (!vendor) throw new Error("Vendor profile not found");

        const discountedPrice = input.discountPercentage
          ? input.price * (1 - input.discountPercentage / 100)
          : input.price;

        return db.createProduct({
          vendorId: vendor.id,
          name: input.name,
          description: input.description,
          category: input.category,
          price: input.price.toString(),
          discountPercentage: input.discountPercentage?.toString(),
          discountedPrice: discountedPrice.toString(),
          stock: input.stock,
          images: input.images ? JSON.stringify(input.images) : null,
        } as any);
      }),

    getProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(({ input }) => {
        return db.getProduct(input.productId);
      }),

    getVendorProducts: protectedProcedure.query(async ({ ctx }) => {
      const vendor = await db.getVendorByUserId(ctx.user.id);
      if (!vendor) return [];
      return db.getVendorProducts(vendor.id);
    }),

    search: publicProcedure
      .input(
        z.object({
          query: z.string(),
          category: z.string().optional(),
        })
      )
      .query(({ input }) => {
        return db.searchProducts(input.query, input.category);
      }),

    update: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          name: z.string().optional(),
          description: z.string().optional(),
          price: z.number().optional(),
          discountPercentage: z.number().optional(),
          stock: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProduct(input.productId);
        if (!product) throw new Error("Product not found");

        const vendor = await db.getVendorByUserId(ctx.user.id);
        if (!vendor || vendor.id !== product.vendorId) {
          throw new Error("Unauthorized");
        }

        const updateData: any = { ...input };
        delete updateData.productId;

        if (input.price && input.discountPercentage) {
          updateData.discountedPrice = input.price * (1 - input.discountPercentage / 100);
        }

        return db.updateProduct(input.productId, updateData);
      }),

    delete: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProduct(input.productId);
        if (!product) throw new Error("Product not found");

        const vendor = await db.getVendorByUserId(ctx.user.id);
        if (!vendor || vendor.id !== product.vendorId) {
          throw new Error("Unauthorized");
        }

        return db.deleteProduct(input.productId);
      }),
  }),

  // ============ CART ROUTES ============
  cart: router({
    addItem: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          quantity: z.number().positive(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.addToCart(ctx.user.id, input.productId, input.quantity);
      }),

    getItems: protectedProcedure.query(({ ctx }) => {
      return db.getCartItems(ctx.user.id);
    }),

    removeItem: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(({ input }) => {
        return db.removeFromCart(input.cartItemId);
      }),

    clear: protectedProcedure.mutation(({ ctx }) => {
      return db.clearCart(ctx.user.id);
    }),
  }),

  // ============ ORDER ROUTES ============
  order: router({
    create: protectedProcedure
      .input(
        z.object({
          vendorId: z.number(),
          items: z.array(
            z.object({
              productId: z.number(),
              quantity: z.number(),
              price: z.number(),
            })
          ),
          shippingAddress: z.object({
            fullName: z.string(),
            phoneNumber: z.string(),
            street: z.string(),
            city: z.string(),
            state: z.string().optional(),
            postalCode: z.string(),
            country: z.string(),
          }),
          couponCode: z.string().optional(),
          totalAmount: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const subtotal = input.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

        return db.createOrder({
          userId: ctx.user.id,
          vendorId: input.vendorId,
          orderNumber,
          status: "pending",
          paymentStatus: "pending",
          subtotal: subtotal.toString(),
          shippingCost: "0",
          tax: "0",
          discountAmount: "0",
          totalAmount: input.totalAmount.toString(),
          couponCode: input.couponCode,
          shippingAddress: JSON.stringify(input.shippingAddress),
          items: JSON.stringify(input.items),
        } as any);
      }),

    getOrder: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(({ input }) => {
        return db.getOrder(input.orderId);
      }),

    getUserOrders: protectedProcedure.query(({ ctx }) => {
      return db.getUserOrders(ctx.user.id);
    }),

    getVendorOrders: protectedProcedure.query(async ({ ctx }) => {
      const vendor = await db.getVendorByUserId(ctx.user.id);
      if (!vendor) return [];
      return db.getVendorOrders(vendor.id);
    }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          orderId: z.number(),
          status: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"]),
        })
      )
      .mutation(({ input }) => {
        return db.updateOrderStatus(input.orderId, input.status);
      }),
  }),

  // ============ MOVIE ROUTES ============
  movie: router({
    getAll: publicProcedure.query(() => {
      return db.getAllMovies();
    }),

    getMovie: publicProcedure
      .input(z.object({ movieId: z.number() }))
      .query(({ input }) => {
        return db.getMovie(input.movieId);
      }),

    search: publicProcedure
      .input(
        z.object({
          query: z.string(),
          genre: z.string().optional(),
        })
      )
      .query(({ input }) => {
        return db.searchMovies(input.query, input.genre);
      }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1),
          description: z.string().optional(),
          genre: z.string(),
          releaseYear: z.number().optional(),
          duration: z.number().optional(),
          posterUrl: z.string(),
          videoUrl: z.string(),
          cast: z.array(z.string()).optional(),
          director: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createMovie({
          ...input,
          uploadedBy: ctx.user.id,
          cast: input.cast ? JSON.stringify(input.cast) : null,
        });
      }),
  }),

  // ============ WATCH HISTORY ROUTES ============
  watchHistory: router({
    add: protectedProcedure
      .input(
        z.object({
          movieId: z.number(),
          watchDuration: z.number().optional(),
          totalDuration: z.number().optional(),
          completed: z.boolean().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.addWatchHistory({
          userId: ctx.user.id,
          movieId: input.movieId,
          watchDuration: input.watchDuration,
          totalDuration: input.totalDuration,
          completed: input.completed,
        });
      }),

    getHistory: protectedProcedure.query(({ ctx }) => {
      return db.getUserWatchHistory(ctx.user.id);
    }),
  }),

  // ============ WATCHLIST ROUTES ============
  watchlist: router({
    add: protectedProcedure
      .input(z.object({ movieId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.addToWatchlist(ctx.user.id, input.movieId);
      }),

    getWatchlist: protectedProcedure.query(({ ctx }) => {
      return db.getUserWatchlist(ctx.user.id);
    }),

    remove: protectedProcedure
      .input(z.object({ movieId: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.removeFromWatchlist(ctx.user.id, input.movieId);
      }),
  }),

  // ============ COUPON ROUTES ============
  coupon: router({
    validate: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(({ input }) => {
        return db.getCouponByCode(input.code);
      }),

    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          discountType: z.enum(["percentage", "fixed"]),
          discountValue: z.number().positive(),
          maxDiscount: z.number().optional(),
          minOrderAmount: z.number().optional(),
          usageLimit: z.number().optional(),
          expiryDate: z.date().optional(),
          vendorId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const vendor = await db.getVendorByUserId(ctx.user.id);
        const vendorId = input.vendorId || (vendor ? vendor.id : undefined);

        return db.createCoupon({
          code: input.code,
          discountType: input.discountType,
          discountValue: input.discountValue.toString(),
          maxDiscount: input.maxDiscount?.toString(),
          minOrderAmount: input.minOrderAmount?.toString(),
          usageLimit: input.usageLimit,
          expiryDate: input.expiryDate,
          createdBy: ctx.user.id,
          couponType: vendor ? "vendor" : "admin",
          vendorId: vendorId,
        } as any);
      }),

    getVendorCoupons: protectedProcedure.query(async ({ ctx }) => {
      const vendor = await db.getVendorByUserId(ctx.user.id);
      if (!vendor) return [];
      return db.getVendorCoupons(vendor.id);
    }),
  }),

  // ============ COMMISSION ROUTES ============
  commission: router({
    getVendorCommissions: protectedProcedure.query(async ({ ctx }) => {
      const vendor = await db.getVendorByUserId(ctx.user.id);
      if (!vendor) return [];
      return db.getVendorCommissions(vendor.id);
    }),

    getTotalEarned: publicProcedure.query(() => {
      return db.getTotalCommissionsEarned();
    }),
  }),

  // ============ ADDRESS ROUTES ============
  address: router({
    create: protectedProcedure
      .input(
        z.object({
          label: z.string().optional(),
          fullName: z.string(),
          phoneNumber: z.string(),
          street: z.string(),
          city: z.string(),
          state: z.string().optional(),
          postalCode: z.string(),
          country: z.string(),
          isDefault: z.boolean().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createAddress({
          userId: ctx.user.id,
          ...input,
        });
      }),

    getAddresses: protectedProcedure.query(({ ctx }) => {
      return db.getUserAddresses(ctx.user.id);
    }),

    update: protectedProcedure
      .input(
        z.object({
          addressId: z.number(),
          label: z.string().optional(),
          fullName: z.string().optional(),
          phoneNumber: z.string().optional(),
          street: z.string().optional(),
          city: z.string().optional(),
          state: z.string().optional(),
          postalCode: z.string().optional(),
          country: z.string().optional(),
          isDefault: z.boolean().optional(),
        })
      )
      .mutation(({ input }) => {
        const { addressId, ...updateData } = input;
        return db.updateAddress(addressId, updateData);
      }),
  }),

  // ============ PAYMENT METHOD ROUTES ============
  paymentMethod: router({
    create: protectedProcedure
      .input(
        z.object({
          type: z.enum(["credit_card", "debit_card", "wallet", "upi"]),
          cardLast4: z.string().optional(),
          cardBrand: z.string().optional(),
          expiryMonth: z.number().optional(),
          expiryYear: z.number().optional(),
          isDefault: z.boolean().optional(),
          stripePaymentMethodId: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createPaymentMethod({
          userId: ctx.user.id,
          ...input,
        });
      }),

    getPaymentMethods: protectedProcedure.query(({ ctx }) => {
      return db.getUserPaymentMethods(ctx.user.id);
    }),
  }),

  // ============ TRANSACTION ROUTES ============
  transaction: router({
    getTransactions: protectedProcedure.query(({ ctx }) => {
      return db.getUserTransactions(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
