CREATE TABLE `trial_calls` (
	`id` text PRIMARY KEY NOT NULL,
	`visitor` text NOT NULL,
	`day` text NOT NULL,
	`reserved_cents` integer NOT NULL,
	`started` integer NOT NULL,
	`finished` integer DEFAULT 0 NOT NULL
);
