CREATE TABLE `content` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`data` text DEFAULT '{}' NOT NULL,
	`active` integer DEFAULT 1 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `content_kind_slug` ON `content` (`kind`,`slug`);--> statement-breakpoint
CREATE TABLE `integration_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`lead_id` text NOT NULL,
	`channel` text NOT NULL,
	`status` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`error` text DEFAULT '' NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `integration_lead_channel` ON `integration_logs` (`lead_id`,`channel`);--> statement-breakpoint
CREATE TABLE `lead_notes` (
	`id` text PRIMARY KEY NOT NULL,
	`lead_id` text NOT NULL,
	`author` text NOT NULL,
	`body` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `notes_lead` ON `lead_notes` (`lead_id`);--> statement-breakpoint
CREATE TABLE `leads` (
	`id` text PRIMARY KEY NOT NULL,
	`reference` text NOT NULL,
	`submission_id` text NOT NULL,
	`name` text NOT NULL,
	`mobile` text NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`city` text DEFAULT '' NOT NULL,
	`service` text NOT NULL,
	`message` text DEFAULT '' NOT NULL,
	`details` text DEFAULT '{}' NOT NULL,
	`callback` text DEFAULT '' NOT NULL,
	`source` text DEFAULT 'Direct' NOT NULL,
	`utm` text DEFAULT '{}' NOT NULL,
	`landing_page` text DEFAULT '' NOT NULL,
	`referrer` text DEFAULT '' NOT NULL,
	`device` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'NEW' NOT NULL,
	`advisor` text DEFAULT 'shivamshukl280@gmail.com' NOT NULL,
	`priority` text DEFAULT 'MEDIUM' NOT NULL,
	`follow_up` text,
	`last_contacted` text,
	`documents` text DEFAULT '[]' NOT NULL,
	`lost_reason` text DEFAULT '' NOT NULL,
	`consent_at` text NOT NULL,
	`consent_version` text DEFAULT '2026-09-v1' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`sheets_status` text DEFAULT 'NOT CONFIGURED' NOT NULL,
	`whatsapp_status` text DEFAULT 'NOT CONFIGURED' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `leads_submission_unique` ON `leads` (`submission_id`);--> statement-breakpoint
CREATE INDEX `leads_advisor_created` ON `leads` (`advisor`,`created_at`);--> statement-breakpoint
CREATE INDEX `leads_status_created` ON `leads` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `leads_follow_up` ON `leads` (`follow_up`);--> statement-breakpoint
CREATE INDEX `leads_mobile` ON `leads` (`mobile`);--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`key` text PRIMARY KEY NOT NULL,
	`count` integer DEFAULT 1 NOT NULL,
	`expires_at` integer NOT NULL
);
