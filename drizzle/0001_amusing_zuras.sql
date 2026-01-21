CREATE TABLE `mapa` (
	`id` int AUTO_INCREMENT NOT NULL,
	`url` text NOT NULL,
	`uploadedBy` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `mapa_id` PRIMARY KEY(`id`)
);
