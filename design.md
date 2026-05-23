# Commerce & Streaming Platform - Mobile App Design

## Design Philosophy

This mobile app is designed for **portrait orientation (9:16)** with **one-handed usage** as the primary interaction model. All screens follow **Apple Human Interface Guidelines (HIG)** to feel like a first-party iOS app with clean typography, intuitive navigation, and consistent spacing.

---

## Screen List

### Authentication & Onboarding
1. **Login Screen** - Email/password login with "Sign Up" and "Forgot Password" links
2. **Sign Up Screen** - Role selection (User/Vendor), email, password, and basic profile info
3. **Role Selection Screen** - Choose between User, Vendor, or Super Admin (if applicable)
4. **Vendor Verification Screen** - Business details, documents, and 2FA setup
5. **Vendor Approval Waiting** - Status indicator while super admin reviews

### User Role - Main Navigation
6. **Home Screen (User)** - Featured products, movie recommendations, quick actions (search, cart, orders)
7. **Browse Products Screen** - Category list, search, filters (price, rating, vendor)
8. **Product Detail Screen** - Images, description, price, reviews, add to cart, vendor info
9. **Movie Catalog Screen** - Movie grid with posters, genres, ratings, watch progress
10. **Movie Detail Screen** - Synopsis, cast, duration, watch now, add to watchlist
11. **Watch Movie Screen** - Video player with playback controls, quality selection, watch history tracking
12. **Shopping Cart Screen** - Items list, quantities, prices, coupon input, checkout button
13. **Checkout Screen** - Shipping address, payment method selection, order review, place order
14. **Payment Screen** - Secure payment gateway integration
15. **Order Confirmation Screen** - Order number, estimated delivery, tracking link
16. **Orders List Screen** - All user orders with status (pending, shipped, delivered, cancelled)
17. **Order Tracking Screen** - Real-time tracking, delivery partner info, estimated arrival
18. **User Profile Screen** - Account info, saved addresses, payment methods, preferences
19. **Watchlist Screen** - Saved movies with play buttons and removal option

### Vendor Role - Main Navigation
20. **Vendor Dashboard Screen** - Sales overview, pending orders, earnings this month, quick stats
21. **Products Management Screen** - List of vendor's products with add/edit/delete actions
22. **Add/Edit Product Screen** - Product name, description, price, discount, images, category
23. **Orders Management Screen** - Incoming orders, fulfillment status, delivery partner assignment
24. **Order Details Screen** - Customer info, items, shipping address, payment status
25. **Coupons Management Screen** - Create/edit/delete vendor coupons, set expiry and usage limits
26. **Vendor Earnings Screen** - Revenue breakdown, commission deductions (12%), payment history
27. **Vendor Profile Screen** - Business info, verification status, 2FA settings, bank details

### Super Admin Role - Main Navigation
28. **Admin Dashboard Screen** - Total users, vendors, revenue, commissions earned, key metrics
29. **Vendors Management Screen** - List of all vendors with approval/block/suspend actions
30. **Users Management Screen** - List of users with search, view details, disable account
31. **Orders Management Screen** - All platform orders with filtering and analytics
32. **Commissions Screen** - Commission tracking, payouts to vendors, revenue reports
33. **Global Settings Screen** - Platform settings, commission rate, payment gateways, feature toggles
34. **Analytics Screen** - Sales trends, product performance, movie performance, user behavior

---

## Primary Content and Functionality

### User Role Flows

**Home Screen (User)**
- Hero banner with featured products/movies
- "Browse Products" and "Browse Movies" buttons
- Recent orders section with quick reorder
- Recommended movies based on watch history
- Search bar at top
- Tab bar: Home, Browse, Movies, Orders, Profile

**Browse Products**
- Category chips (Electronics, Fashion, Home, etc.)
- Product grid (2 columns) with image, name, price, rating
- Filters: Price range, Rating, Vendor, In Stock
- Search by product name
- Pull-to-refresh

**Product Detail**
- Large product image carousel
- Product name, price, discount (if any)
- Star rating and review count
- Description and specifications
- Vendor name and rating (clickable to vendor profile)
- Quantity selector
- "Add to Cart" button
- Customer reviews section with pagination

**Shopping Cart**
- List of items with image, name, price, quantity controls
- Remove item button
- Subtotal, shipping cost, tax calculation
- Coupon code input field
- "Proceed to Checkout" button

**Checkout**
- Shipping address selector or add new address
- Payment method selector (credit card, digital wallet)
- Order summary (items, subtotal, shipping, tax, total)
- "Place Order" button

**Orders List**
- Tabs: All, Pending, Shipped, Delivered, Cancelled
- Order cards showing order ID, date, total, status, estimated delivery
- Tap to view order details and tracking

**Movie Catalog**
- Movie grid (2 columns) with poster images
- Genre filter chips
- Search by movie name
- Rating and duration displayed on poster
- Tap to view details

**Movie Detail**
- Large poster image
- Title, release year, duration, rating
- Synopsis
- Cast and crew
- "Watch Now" button
- "Add to Watchlist" button
- Related movies section

**Watch Movie**
- Full-screen video player
- Playback controls (play/pause, seek, volume)
- Quality selector (480p, 720p, 1080p)
- Fullscreen toggle
- Progress tracking for watch history

### Vendor Role Flows

**Vendor Dashboard**
- Sales card: Total sales this month, trend indicator
- Pending orders card: Count and link to orders
- Earnings card: Total earnings, commission deducted (12%), net amount
- Quick stats: Total products, total reviews, average rating
- Recent orders list (last 5)

**Products Management**
- List of vendor's products with image, name, price, stock status
- Add button (floating action button)
- Edit/Delete actions on each product (swipe or long press)
- Filter by category or status

**Add/Edit Product**
- Product name input
- Category dropdown
- Description text area
- Price input
- Discount percentage input (optional)
- Stock quantity input
- Image picker (upload up to 5 images)
- Save button

**Orders Management**
- List of incoming orders with customer name, order date, total, status
- Status badges: Pending, Processing, Ready to Ship, Shipped, Delivered
- Assign delivery partner button
- Mark as shipped action
- View order details

**Coupons Management**
- List of active coupons with code, discount, expiry date, usage count
- Add button to create new coupon
- Edit/Delete actions
- Coupon details: Code, discount type (% or fixed), expiry date, usage limit

**Vendor Earnings**
- Revenue breakdown chart (last 30 days)
- Earnings card: Gross sales, commission (12%), net earnings
- Payout history with dates and amounts
- Bank account details section

### Super Admin Role Flows

**Admin Dashboard**
- Key metrics: Total users, total vendors, total revenue, total commissions earned
- Charts: Revenue trend (last 12 months), vendor growth, product sales
- Pending vendor approvals count
- Recent transactions list

**Vendors Management**
- List of all vendors with name, business type, status (Active, Pending, Blocked, Suspended)
- Approve/Block/Suspend buttons for pending vendors
- View vendor details (business info, verification documents)
- Search and filter by status

**Users Management**
- List of all users with name, email, registration date, status
- Search by name or email
- Disable/Enable account action
- View user activity

**Orders Management**
- List of all platform orders with order ID, customer, vendor, total, status
- Filter by status, date range, vendor
- View order details and transaction info

**Commissions Screen**
- Commission summary: Total commission earned, pending payouts
- Commission breakdown by vendor
- Payout history with dates and amounts
- Set commission rate (currently 12%)

**Global Settings**
- Commission rate setting
- Payment gateway configuration
- Feature toggles (enable/disable movie streaming, coupons, etc.)
- Platform notifications settings

**Analytics Screen**
- Sales trends chart (revenue over time)
- Top products by sales
- Top movies by views
- User engagement metrics (MAU, DAU)
- Vendor performance ranking

---

## Key User Flows

### Flow 1: User Browses and Purchases a Product
1. User taps "Browse" tab → Product list screen
2. User searches or filters products → Product grid updates
3. User taps product → Product detail screen
4. User reviews details and taps "Add to Cart"
5. User taps cart icon → Shopping cart screen
6. User enters coupon code (optional) → Discount applied
7. User taps "Checkout" → Checkout screen
8. User selects shipping address and payment method
9. User taps "Place Order" → Payment screen
10. Payment processed → Order confirmation screen
11. User can track order from Orders list

### Flow 2: User Watches a Movie
1. User taps "Movies" tab → Movie catalog screen
2. User searches or filters by genre → Movie grid updates
3. User taps movie → Movie detail screen
4. User taps "Watch Now" → Video player screen
5. User watches movie with playback controls
6. Watch history automatically tracked
7. User can add to watchlist for later

### Flow 3: Vendor Adds a Product
1. Vendor logs in → Vendor dashboard
2. Vendor taps "Products" → Products management screen
3. Vendor taps "+" button → Add product screen
4. Vendor fills in product details and uploads images
5. Vendor taps "Save" → Product added to catalog
6. Product appears in user search/browse

### Flow 4: Vendor Manages Orders
1. Vendor logs in → Vendor dashboard
2. Vendor taps "Orders" → Orders management screen
3. Vendor reviews pending orders
4. Vendor taps order → Order details screen
5. Vendor assigns delivery partner
6. Vendor marks as shipped
7. Customer receives notification and can track

### Flow 5: Super Admin Approves a Vendor
1. Super admin logs in → Admin dashboard
2. Super admin sees "Pending Approvals" count
3. Super admin taps → Vendors management screen
4. Super admin reviews vendor details and documents
5. Super admin taps "Approve" or "Block"
6. Vendor receives notification
7. If approved, vendor can start selling

---

## Color Choices

**Brand Colors:**
- **Primary (Teal)**: `#0a7ea4` - Main action buttons, highlights, active states
- **Secondary (Orange)**: `#ff6b35` - Call-to-action, special offers, badges
- **Success (Green)**: `#22c55e` - Order confirmed, payment success, in stock
- **Warning (Amber)**: `#f59e0b` - Pending status, limited stock, attention needed
- **Error (Red)**: `#ef4444` - Order cancelled, payment failed, errors

**Neutral Colors:**
- **Background**: `#ffffff` (light) / `#151718` (dark)
- **Surface**: `#f5f5f5` (light) / `#1e2022` (dark)
- **Foreground (Text)**: `#11181c` (light) / `#ecedee` (dark)
- **Muted (Secondary Text)**: `#687076` (light) / `#9ba1a6` (dark)
- **Border**: `#e5e7eb` (light) / `#334155` (dark)

**Semantic Colors:**
- **Vendor Badge**: Purple `#8b5cf6`
- **Admin Badge**: Indigo `#6366f1`
- **User Badge**: Cyan `#06b6d4`

---

## Typography & Spacing

**Typography:**
- **Headings**: System font, bold, sizes 24-32px
- **Body**: System font, regular, 16px
- **Small**: System font, regular, 14px
- **Captions**: System font, regular, 12px

**Spacing:**
- **Padding**: 16px (standard), 12px (compact), 24px (generous)
- **Gap between items**: 12px
- **Corner radius**: 12px (cards), 8px (buttons), 4px (inputs)

---

## Interaction Patterns

- **Pull-to-refresh**: Available on all list screens
- **Swipe to delete**: Available on cart items, saved addresses, payment methods
- **Long press**: Available for additional actions (edit, delete, share)
- **Haptic feedback**: Light haptic on button taps, medium on successful actions
- **Loading states**: Skeleton screens for lists, spinner for single items
- **Empty states**: Friendly message with illustration and action button
- **Error states**: Clear error message with retry button

---

## Navigation Structure

**Tab Bar (Bottom):**
- Home (house icon)
- Browse (magnifying glass icon)
- Movies (film icon) [User only]
- Orders (box icon) [User only]
- Dashboard [Vendor/Admin only]
- Profile (person icon)

**Modal Screens:**
- Login/Sign Up (full screen)
- Checkout (bottom sheet)
- Payment (full screen)
- Video player (full screen)

---

## Accessibility Considerations

- All buttons have minimum 44x44pt touch target
- Color contrast ratio ≥ 4.5:1 for text
- VoiceOver support for all interactive elements
- Large text support (up to 200%)
- Dark mode support with proper contrast
- Haptic feedback for visual-only feedback
