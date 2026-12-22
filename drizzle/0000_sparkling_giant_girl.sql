CREATE TABLE `memberships` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`paid_date` text NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency` text DEFAULT 'UAH' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `packages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`trainer_id` integer NOT NULL,
	`paid_date` text NOT NULL,
	`sessions` integer NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency` text DEFAULT 'UAH' NOT NULL,
	`payment_method` text,
	FOREIGN KEY (`trainer_id`) REFERENCES `trainers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `trainers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trainers_name_unique` ON `trainers` (`name`);--> statement-breakpoint
CREATE TABLE `workouts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`type` text NOT NULL,
	`trainer_id` integer,
	`billing` text DEFAULT 'none' NOT NULL,
	`price_minor` integer,
	`currency` text DEFAULT 'UAH' NOT NULL,
	`paid_date` text,
	`payment_method` text,
	`duration_min` integer,
	`focus` text,
	`notes` text,
	FOREIGN KEY (`trainer_id`) REFERENCES `trainers`(`id`) ON UPDATE no action ON DELETE no action
);
