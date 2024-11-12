# Define variables
DOCKER_COMPOSE = ./vendor/bin/sail

# Default target
.PHONY: help
help:
	@echo "Usage: make [target]"
	@echo ""
	@echo "Targets:"
	@echo "  up               Start the Docker services in detached mode"
	@echo "  down             Stop the Docker services"
	@echo "  migrate-refresh  Run migrations with fresh database and seed"
	@echo "  queue-work       Start the Laravel queue worker"
	@echo "  reverb-work      Start the Reverb worker"

# Start the Docker services in detached mode
.PHONY: up
up:
	$(DOCKER_COMPOSE) up -d
	npm run dev

# Stop the Docker services
.PHONY: down
down:
	$(DOCKER_COMPOSE) down

# Run migrations with fresh database and seed
.PHONY: migrate-refresh
migrate-refresh:
	$(DOCKER_COMPOSE) exec laravel.test php artisan migrate:fresh --seed

# Start the Laravel queue worker
.PHONY: queue-work
queue-work:
	$(DOCKER_COMPOSE) exec laravel.test php artisan queue:work

# Start the Reverb worker
.PHONY: reverb-work
reverb-work:
	$(DOCKER_COMPOSE) exec laravel.test php artisan reverb:start

.PHONY: typegen

typegen:
	$(DOCKER_COMPOSE) npm run typegen

.PHONY: lint

lint:
	./vendor/bin/pint