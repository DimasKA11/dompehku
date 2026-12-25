CREATE TABLE `recurring` (
	`id` integer PRIMARY KEY NOT NULL,
	`amount` integer NOT NULL,
	`categoryId` integer NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`day` integer NOT NULL,
	`nextDate` text NOT NULL,
	FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "recurring_amount_positive" CHECK("recurring"."amount" > 0)
);
