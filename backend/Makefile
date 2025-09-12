.PHONY: migrate-up migrate-down migrate-status build run clean

# マイグレーション関連
migrate-up:
	@echo "Running database migrations..."
	go run migrate/main.go up

migrate-down:
	@echo "Rolling back database migrations..."
	go run migrate/main.go down

migrate-status:
	@echo "Checking migration status..."
	go run migrate/main.go status

# アプリケーション関連
build:
	@echo "Building application..."
	go build -o bin/todo .

run:
	@echo "Starting application..."
	go run .

# 開発環境セットアップ
setup: migrate-up
	@echo "Development environment setup complete!"

# クリーンアップ
clean:
	@echo "Cleaning up..."
	rm -rf bin/
	go clean

# 依存関係管理
deps:
	@echo "Installing dependencies..."
	go mod download
	go mod tidy
