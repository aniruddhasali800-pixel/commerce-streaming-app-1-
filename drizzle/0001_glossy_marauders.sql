CREATE TABLE `addresses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`label` varchar(50),
	`fullName` varchar(255) NOT NULL,
	`phoneNumber` varchar(20) NOT NULL,
	`street` varchar(255) NOT NULL,
	`city` varchar(100) NOT NULL,
	`state` varchar(100),
	`postalCode` varchar(20) NOT NULL,
	`country` varchar(100) NOT NULL,
	`isDefault` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `addresses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cartItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`productId` int NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cartItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `commissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` int NOT NULL,
	`vendorId` int NOT NULL,
	`grossAmount` decimal(10,2) NOT NULL,
	`commissionRate` decimal(5,2) DEFAULT '12.00',
	`commissionAmount` decimal(10,2) NOT NULL,
	`netAmount` decimal(10,2) NOT NULL,
	`status` enum('pending','paid','cancelled') NOT NULL DEFAULT 'pending',
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `commissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`discountType` enum('percentage','fixed') NOT NULL,
	`discountValue` decimal(10,2) NOT NULL,
	`maxDiscount` decimal(10,2),
	`minOrderAmount` decimal(10,2) DEFAULT '0.00',
	`usageLimit` int,
	`usageCount` int DEFAULT 0,
	`expiryDate` timestamp,
	`createdBy` int NOT NULL,
	`couponType` enum('admin','vendor') NOT NULL,
	`vendorId` int,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `coupons_id` PRIMARY KEY(`id`),
	CONSTRAINT `coupons_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `movies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`genre` varchar(100),
	`releaseYear` int,
	`duration` int,
	`rating` decimal(3,2) DEFAULT '0.00',
	`ratingCount` int DEFAULT 0,
	`posterUrl` varchar(500),
	`videoUrl` varchar(500),
	`cast` json,
	`director` varchar(255),
	`uploadedBy` int,
	`status` enum('active','inactive','archived') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `movies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`vendorId` int NOT NULL,
	`orderNumber` varchar(50) NOT NULL,
	`status` enum('pending','confirmed','processing','shipped','delivered','cancelled','returned') NOT NULL DEFAULT 'pending',
	`paymentStatus` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`subtotal` decimal(10,2) NOT NULL,
	`shippingCost` decimal(10,2) DEFAULT '0.00',
	`tax` decimal(10,2) DEFAULT '0.00',
	`discountAmount` decimal(10,2) DEFAULT '0.00',
	`totalAmount` decimal(10,2) NOT NULL,
	`couponCode` varchar(50),
	`shippingAddress` json,
	`deliveryPartner` varchar(255),
	`trackingNumber` varchar(100),
	`items` json,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deliveredAt` timestamp,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_orderNumber_unique` UNIQUE(`orderNumber`)
);
--> statement-breakpoint
CREATE TABLE `paymentMethods` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('credit_card','debit_card','wallet','upi') NOT NULL,
	`cardLast4` varchar(4),
	`cardBrand` varchar(50),
	`expiryMonth` int,
	`expiryYear` int,
	`isDefault` boolean DEFAULT false,
	`stripePaymentMethodId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paymentMethods_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendorId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100) NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`discountPercentage` decimal(5,2) DEFAULT '0.00',
	`discountedPrice` decimal(10,2),
	`stock` int NOT NULL DEFAULT 0,
	`images` json,
	`rating` decimal(3,2) DEFAULT '0.00',
	`reviewCount` int DEFAULT 0,
	`status` enum('active','inactive','archived') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` int NOT NULL,
	`userId` int NOT NULL,
	`orderId` int,
	`rating` int NOT NULL,
	`title` varchar(255),
	`comment` text,
	`images` json,
	`helpful` int DEFAULT 0,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` int,
	`userId` int NOT NULL,
	`type` enum('payment','refund','commission') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`status` enum('pending','completed','failed') NOT NULL DEFAULT 'pending',
	`paymentGateway` varchar(50),
	`transactionId` varchar(255),
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`role` enum('user','vendor','admin') NOT NULL,
	`phoneNumber` varchar(20),
	`profilePicture` varchar(500),
	`bio` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `userProfiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `vendors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`businessName` varchar(255) NOT NULL,
	`businessType` varchar(100),
	`businessRegistration` varchar(255),
	`businessDocument` varchar(500),
	`bankAccountName` varchar(255),
	`bankAccountNumber` varchar(50),
	`bankCode` varchar(20),
	`status` enum('pending','approved','blocked','suspended') NOT NULL DEFAULT 'pending',
	`verificationStatus` enum('unverified','verified','rejected') NOT NULL DEFAULT 'unverified',
	`twoFactorEnabled` boolean NOT NULL DEFAULT false,
	`twoFactorSecret` varchar(255),
	`rating` decimal(3,2) DEFAULT '0.00',
	`totalReviews` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`approvedAt` timestamp,
	CONSTRAINT `vendors_id` PRIMARY KEY(`id`),
	CONSTRAINT `vendors_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `watchHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`movieId` int NOT NULL,
	`watchedAt` timestamp NOT NULL DEFAULT (now()),
	`watchDuration` int,
	`totalDuration` int,
	`completed` boolean DEFAULT false,
	CONSTRAINT `watchHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `watchlist` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`movieId` int NOT NULL,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `watchlist_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_userId` ON `addresses` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `cartItems` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_productId` ON `cartItems` (`productId`);--> statement-breakpoint
CREATE INDEX `idx_vendorId` ON `commissions` (`vendorId`);--> statement-breakpoint
CREATE INDEX `idx_orderId` ON `commissions` (`orderId`);--> statement-breakpoint
CREATE INDEX `idx_code` ON `coupons` (`code`);--> statement-breakpoint
CREATE INDEX `idx_createdBy` ON `coupons` (`createdBy`);--> statement-breakpoint
CREATE INDEX `idx_genre` ON `movies` (`genre`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `orders` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_vendorId` ON `orders` (`vendorId`);--> statement-breakpoint
CREATE INDEX `idx_status` ON `orders` (`status`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `paymentMethods` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_vendorId` ON `products` (`vendorId`);--> statement-breakpoint
CREATE INDEX `idx_category` ON `products` (`category`);--> statement-breakpoint
CREATE INDEX `idx_productId` ON `reviews` (`productId`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `reviews` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `transactions` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_orderId` ON `transactions` (`orderId`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `userProfiles` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `vendors` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_status` ON `vendors` (`status`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `watchHistory` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_movieId` ON `watchHistory` (`movieId`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `watchlist` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_movieId` ON `watchlist` (`movieId`);