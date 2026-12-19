ALTER TABLE `products` RENAME COLUMN "price_cents" TO "satang";--> statement-breakpoint
ALTER TABLE `products` ADD `available` integer DEFAULT true NOT NULL;