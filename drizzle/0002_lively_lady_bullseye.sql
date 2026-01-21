CREATE TABLE `equipamentos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`total` int NOT NULL DEFAULT 0,
	`emUso` int NOT NULL DEFAULT 0,
	`disponivel` int NOT NULL DEFAULT 0,
	`indisponivel` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `equipamentos_id` PRIMARY KEY(`id`)
);
