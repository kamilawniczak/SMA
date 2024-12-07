# Define the Docker Compose command using Laravel Sail
DOCKER_COMPOSE = ./vendor/bin/sail

# Help command to display available targets and their descriptions
.PHONY: help
help:
	@echo "Usage: make [target]"
	@echo ""
	@echo "Targets:"
	@echo "  up               Start all services (Docker, queue, reverb, vite)"
	@echo "  down             Stop the Docker services"
	@echo "  migrate-refresh  Run migrations with fresh database and seed"
	@echo "  typegen         Generate TypeScript types"
	@echo "  lint            Run Laravel Pint"

# Main startup target that:
# 1. Starts Docker containers in detached mode
# 2. Starts Laravel queue worker
# 3. Starts Reverb WebSocket server
# 4. Starts Vite development server
.PHONY: up
up:
	$(DOCKER_COMPOSE) up -d
	$(DOCKER_COMPOSE) exec -d laravel.test php artisan queue:work
	$(DOCKER_COMPOSE) exec -d laravel.test php artisan reverb:start
	$(DOCKER_COMPOSE) exec -d laravel.test npm run dev

# Generate TypeScript types from Laravel backend
.PHONY: typegen
typegen:
	$(DOCKER_COMPOSE) npm run typegen

# Run Laravel Pint for PHP code formatting
.PHONY: lint
lint:
	./vendor/bin/pint

# Reset and seed the database:
# - Drops all tables
# - Runs all migrations
# - Seeds the database with test data
.PHONY: migrate-refresh
migrate-refresh:
	$(DOCKER_COMPOSE) exec laravel.test php artisan migrate:fresh --seed

# Shutdown all Docker containers and services
.PHONY: down
down:
	$(DOCKER_COMPOSE) down
