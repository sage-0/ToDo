package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"

	"todo/database"
	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb/types"
)

type CreateTableConfig struct {
	TableName            string                       `json:"TableName"`
	KeySchema            []KeySchemaElement          `json:"KeySchema"`
	AttributeDefinitions []AttributeDefinition       `json:"AttributeDefinitions"`
	BillingMode          string                      `json:"BillingMode"`
}

type KeySchemaElement struct {
	AttributeName string `json:"AttributeName"`
	KeyType       string `json:"KeyType"`
}

type AttributeDefinition struct {
	AttributeName string `json:"AttributeName"`
	AttributeType string `json:"AttributeType"`
}

type DropTableConfig struct {
	TableName string `json:"TableName"`
}

func main() {
	if len(os.Args) < 2 {
		log.Fatal("Usage: go run migrate/main.go [up|down|status]")
	}

	action := os.Args[1]

	// DynamoDB クライアント初期化
	client, err := database.InitializeDynamoClient()
	if err != nil {
		log.Fatalf("Failed to initialize DynamoDB client: %v", err)
	}

	ctx := context.Background()

	switch action {
	case "up":
		if err := runMigrationsUp(ctx, client); err != nil {
			log.Fatalf("Migration up failed: %v", err)
		}
		log.Println("All migrations applied successfully")
	case "down":
		if err := runMigrationsDown(ctx, client); err != nil {
			log.Fatalf("Migration down failed: %v", err)
		}
		log.Println("Migration rollback completed")
	case "status":
		if err := showMigrationStatus(ctx, client); err != nil {
			log.Fatalf("Failed to show migration status: %v", err)
		}
	default:
		log.Fatal("Invalid action. Use: up, down, or status")
	}
}

func runMigrationsUp(ctx context.Context, client *dynamodb.Client) error {
	// schema_migrationsテーブル作成
	if err := createMigrationsTable(ctx, client); err != nil {
		return err
	}

	// 各マイグレーションファイルを実行
	migrations := []string{
		"001_create_users_table.up.json",
		"002_create_todos_table.up.json",
	}

	for _, migration := range migrations {
		if err := applyMigration(ctx, client, migration); err != nil {
			return fmt.Errorf("failed to apply migration %s: %w", migration, err)
		}
		log.Printf("Applied migration: %s", migration)
	}

	return nil
}

func runMigrationsDown(ctx context.Context, client *dynamodb.Client) error {
	// ロールバック処理（簡略化）
	migrations := []string{
		"002_create_todos_table.down.json",
		"001_create_users_table.down.json",
	}

	for _, migration := range migrations {
		if err := rollbackMigration(ctx, client, migration); err != nil {
			log.Printf("Warning: failed to rollback migration %s: %v", migration, err)
		} else {
			log.Printf("Rolled back migration: %s", migration)
		}
	}

	return nil
}

func showMigrationStatus(ctx context.Context, client *dynamodb.Client) error {
	log.Println("Migration Status:")
	
	// テーブル一覧を取得
	result, err := client.ListTables(ctx, &dynamodb.ListTablesInput{})
	if err != nil {
		return err
	}

	for _, tableName := range result.TableNames {
		log.Printf("✓ Table exists: %s", tableName)
	}

	return nil
}

func createMigrationsTable(ctx context.Context, client *dynamodb.Client) error {
	// テーブルが既に存在するかチェック
	_, err := client.DescribeTable(ctx, &dynamodb.DescribeTableInput{
		TableName: aws.String("schema_migrations"),
	})
	if err == nil {
		return nil // 既に存在する
	}

	// マイグレーション履歴テーブル作成
	_, err = client.CreateTable(ctx, &dynamodb.CreateTableInput{
		TableName: aws.String("schema_migrations"),
		KeySchema: []types.KeySchemaElement{
			{
				AttributeName: aws.String("version"),
				KeyType:       types.KeyTypeHash,
			},
		},
		AttributeDefinitions: []types.AttributeDefinition{
			{
				AttributeName: aws.String("version"),
				AttributeType: types.ScalarAttributeTypeS,
			},
		},
		BillingMode: types.BillingModePayPerRequest,
	})

	return err
}

func applyMigration(ctx context.Context, client *dynamodb.Client, filename string) error {
	// JSONファイルを読み込み
	data, err := os.ReadFile(fmt.Sprintf("migrations/%s", filename))
	if err != nil {
		return err
	}

	var config CreateTableConfig
	if err := json.Unmarshal(data, &config); err != nil {
		return err
	}

	// テーブルが既に存在するかチェック
	_, err = client.DescribeTable(ctx, &dynamodb.DescribeTableInput{
		TableName: aws.String(config.TableName),
	})
	if err == nil {
		log.Printf("Table %s already exists, skipping", config.TableName)
		return nil
	}

	// DynamoDB用の型に変換
	keySchema := make([]types.KeySchemaElement, len(config.KeySchema))
	for i, ks := range config.KeySchema {
		keyType := types.KeyTypeHash
		if ks.KeyType == "RANGE" {
			keyType = types.KeyTypeRange
		}
		keySchema[i] = types.KeySchemaElement{
			AttributeName: aws.String(ks.AttributeName),
			KeyType:       keyType,
		}
	}

	attributeDefinitions := make([]types.AttributeDefinition, len(config.AttributeDefinitions))
	for i, ad := range config.AttributeDefinitions {
		attrType := types.ScalarAttributeTypeS
		switch ad.AttributeType {
		case "N":
			attrType = types.ScalarAttributeTypeN
		case "B":
			attrType = types.ScalarAttributeTypeB
		}
		attributeDefinitions[i] = types.AttributeDefinition{
			AttributeName: aws.String(ad.AttributeName),
			AttributeType: attrType,
		}
	}

	// テーブル作成
	_, err = client.CreateTable(ctx, &dynamodb.CreateTableInput{
		TableName:            aws.String(config.TableName),
		KeySchema:            keySchema,
		AttributeDefinitions: attributeDefinitions,
		BillingMode:          types.BillingModePayPerRequest,
	})

	return err
}

func rollbackMigration(ctx context.Context, client *dynamodb.Client, filename string) error {
	// JSONファイルを読み込み
	data, err := os.ReadFile(fmt.Sprintf("migrations/%s", filename))
	if err != nil {
		return err
	}

	var config DropTableConfig
	if err := json.Unmarshal(data, &config); err != nil {
		return err
	}

	// テーブル削除
	_, err = client.DeleteTable(ctx, &dynamodb.DeleteTableInput{
		TableName: aws.String(config.TableName),
	})

	return err
}
