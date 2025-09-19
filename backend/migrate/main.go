package main

import (
	"context"
	"encoding/json"
	"fmt"
	"io/fs"
	"log"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"todo/database"
	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb/types"
)

// Migration represents a database migration
type Migration struct {
	Version   int
	Name      string
	UpSQL     string
	DownSQL   string
	Applied   bool
	Timestamp string
}

// MigrationManager manages database migrations
type MigrationManager struct {
	client        *dynamodb.Client
	migrationsDir string
}

// CreateTableInput represents DynamoDB table creation configuration
type CreateTableInput struct {
	TableName            string                       `json:"TableName"`
	KeySchema            []types.KeySchemaElement     `json:"KeySchema"`
	AttributeDefinitions []types.AttributeDefinition `json:"AttributeDefinitions"`
	BillingMode          types.BillingMode           `json:"BillingMode"`
}

// Legacy types for backward compatibility with existing JSON files
type CreateTableConfig struct {
	TableName               string                `json:"TableName"`
	KeySchema               []KeySchemaElement    `json:"KeySchema"`
	AttributeDefinitions    []AttributeDefinition `json:"AttributeDefinitions"`
	GlobalSecondaryIndexes  []GlobalSecondaryIndex `json:"GlobalSecondaryIndexes,omitempty"`
	BillingMode             string               `json:"BillingMode"`
}

type KeySchemaElement struct {
	AttributeName string `json:"AttributeName"`
	KeyType       string `json:"KeyType"`
}

type AttributeDefinition struct {
	AttributeName string `json:"AttributeName"`
	AttributeType string `json:"AttributeType"`
}

type GlobalSecondaryIndex struct {
	IndexName  string             `json:"IndexName"`
	KeySchema  []KeySchemaElement `json:"KeySchema"`
	Projection Projection         `json:"Projection"`
}

type Projection struct {
	ProjectionType string `json:"ProjectionType"`
}

type DropTableConfig struct {
	TableName string `json:"TableName"`
}

type DropTableInput struct {
	TableName string `json:"TableName"`
}

// NewMigrationManager creates a new MigrationManager instance
func NewMigrationManager(client *dynamodb.Client, migrationsDir string) *MigrationManager {
	return &MigrationManager{
		client:        client,
		migrationsDir: migrationsDir,
	}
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

	// MigrationManager初期化
	manager := NewMigrationManager(client, "migrations")
	ctx := context.Background()

	switch action {
	case "up":
		if err := manager.RunMigrations(ctx); err != nil {
			log.Fatalf("Migration up failed: %v", err)
		}
		log.Println("All migrations applied successfully")
	case "down":
		if err := runMigrationsDown(ctx, client); err != nil {
			log.Fatalf("Migration down failed: %v", err)
		}
		log.Println("Migration rollback completed")
	case "status":
		if err := manager.ShowStatus(ctx); err != nil {
			log.Fatalf("Failed to show migration status: %v", err)
		}
	default:
		log.Fatal("Invalid action. Use: up, down, or status")
	}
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

// CreateMigrationsTable creates the schema_migrations table if it doesn't exist
func (m *MigrationManager) CreateMigrationsTable(ctx context.Context) error {
	// マイグレーション履歴テーブルが存在するかチェック
	_, err := m.client.DescribeTable(ctx, &dynamodb.DescribeTableInput{
		TableName: aws.String("schema_migrations"),
	})
	if err == nil {
		return nil // 既に存在する
	}

	// マイグレーション履歴テーブル作成
	_, err = m.client.CreateTable(ctx, &dynamodb.CreateTableInput{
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

// GetAppliedMigrations returns a map of applied migration versions
func (m *MigrationManager) GetAppliedMigrations(ctx context.Context) (map[int]bool, error) {
	result, err := m.client.Scan(ctx, &dynamodb.ScanInput{
		TableName: aws.String("schema_migrations"),
	})
	if err != nil {
		return nil, err
	}

	applied := make(map[int]bool)
	for _, item := range result.Items {
		if versionAttr, ok := item["version"]; ok {
			if versionStr, ok := versionAttr.(*types.AttributeValueMemberS); ok {
				if version, err := strconv.Atoi(versionStr.Value); err == nil {
					applied[version] = true
				}
			}
		}
	}

	return applied, nil
}

// LoadMigrations loads all migration files from the migrations directory
func (m *MigrationManager) LoadMigrations() ([]Migration, error) {
	var migrations []Migration

	err := filepath.WalkDir(m.migrationsDir, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}

		if !d.IsDir() && strings.HasSuffix(path, ".up.json") {
			// ファイル名から版号を抽出
			basename := filepath.Base(path)
			parts := strings.Split(basename, "_")
			if len(parts) < 2 {
				return fmt.Errorf("invalid migration file name: %s", basename)
			}

			version, err := strconv.Atoi(parts[0])
			if err != nil {
				return fmt.Errorf("invalid version in file name: %s", basename)
			}

			name := strings.TrimSuffix(strings.Join(parts[1:], "_"), ".up.json")

			migration := Migration{
				Version: version,
				Name:    name,
				UpSQL:   path,
			}

			// 対応するdownファイルを探す
			downPath := strings.Replace(path, ".up.json", ".down.json", 1)
			migration.DownSQL = downPath

			migrations = append(migrations, migration)
		}

		return nil
	})

	if err != nil {
		return nil, err
	}

	// バージョンでソート
	sort.Slice(migrations, func(i, j int) bool {
		return migrations[i].Version < migrations[j].Version
	})

	return migrations, nil
}

// RunMigrations executes all pending migrations
func (m *MigrationManager) RunMigrations(ctx context.Context) error {
	// マイグレーション履歴テーブル作成
	if err := m.CreateMigrationsTable(ctx); err != nil {
		return fmt.Errorf("failed to create migrations table: %w", err)
	}

	// 適用済みマイグレーション取得
	applied, err := m.GetAppliedMigrations(ctx)
	if err != nil {
		return fmt.Errorf("failed to get applied migrations: %w", err)
	}

	// マイグレーションファイル読み込み
	migrations, err := m.LoadMigrations()
	if err != nil {
		return fmt.Errorf("failed to load migrations: %w", err)
	}

	// 未適用のマイグレーションを実行
	for _, migration := range migrations {
		if applied[migration.Version] {
			fmt.Printf("Migration %d (%s) already applied, skipping\n", migration.Version, migration.Name)
			continue
		}

		fmt.Printf("Running migration %d (%s)...\n", migration.Version, migration.Name)

		if err := m.runUpMigration(ctx, migration); err != nil {
			return fmt.Errorf("failed to run migration %d: %w", migration.Version, err)
		}

		// マイグレーション履歴に記録
		if err := m.recordMigration(ctx, migration.Version); err != nil {
			return fmt.Errorf("failed to record migration %d: %w", migration.Version, err)
		}

		fmt.Printf("Migration %d (%s) completed\n", migration.Version, migration.Name)
	}

	return nil
}

// runUpMigration executes a single up migration
func (m *MigrationManager) runUpMigration(ctx context.Context, migration Migration) error {
	// JSONファイルを読み込み
	data, err := os.ReadFile(migration.UpSQL)
	if err != nil {
		return err
	}

	var config CreateTableConfig
	if err := json.Unmarshal(data, &config); err != nil {
		return err
	}

	// テーブルが既に存在するかチェック
	_, err = m.client.DescribeTable(ctx, &dynamodb.DescribeTableInput{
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

	// GlobalSecondaryIndexes の変換
	var globalSecondaryIndexes []types.GlobalSecondaryIndex
	for _, gsi := range config.GlobalSecondaryIndexes {
		gsiKeySchema := make([]types.KeySchemaElement, len(gsi.KeySchema))
		for i, ks := range gsi.KeySchema {
			keyType := types.KeyTypeHash
			if ks.KeyType == "RANGE" {
				keyType = types.KeyTypeRange
			}
			gsiKeySchema[i] = types.KeySchemaElement{
				AttributeName: aws.String(ks.AttributeName),
				KeyType:       keyType,
			}
		}

		projectionType := types.ProjectionTypeAll
		switch gsi.Projection.ProjectionType {
		case "KEYS_ONLY":
			projectionType = types.ProjectionTypeKeysOnly
		case "INCLUDE":
			projectionType = types.ProjectionTypeInclude
		}

		globalSecondaryIndexes = append(globalSecondaryIndexes, types.GlobalSecondaryIndex{
			IndexName: aws.String(gsi.IndexName),
			KeySchema: gsiKeySchema,
			Projection: &types.Projection{
				ProjectionType: projectionType,
			},
		})
	}

	// テーブル作成入力
	createTableInput := &dynamodb.CreateTableInput{
		TableName:            aws.String(config.TableName),
		KeySchema:            keySchema,
		AttributeDefinitions: attributeDefinitions,
		BillingMode:          types.BillingModePayPerRequest,
	}

	// GSIがある場合は追加
	if len(globalSecondaryIndexes) > 0 {
		createTableInput.GlobalSecondaryIndexes = globalSecondaryIndexes
	}

	// テーブル作成
	_, err = m.client.CreateTable(ctx, createTableInput)

	return err
}

// recordMigration records a migration as applied in the schema_migrations table
func (m *MigrationManager) recordMigration(ctx context.Context, version int) error {
	_, err := m.client.PutItem(ctx, &dynamodb.PutItemInput{
		TableName: aws.String("schema_migrations"),
		Item: map[string]types.AttributeValue{
			"version": &types.AttributeValueMemberS{Value: strconv.Itoa(version)},
		},
	})
	return err
}

// ShowStatus displays the current migration status
func (m *MigrationManager) ShowStatus(ctx context.Context) error {
	log.Println("Migration Status:")
	
	// 適用済みマイグレーション取得
	applied, err := m.GetAppliedMigrations(ctx)
	if err != nil {
		return fmt.Errorf("failed to get applied migrations: %w", err)
	}

	// マイグレーションファイル読み込み
	migrations, err := m.LoadMigrations()
	if err != nil {
		return fmt.Errorf("failed to load migrations: %w", err)
	}

	// マイグレーション状態表示
	for _, migration := range migrations {
		status := "PENDING"
		if applied[migration.Version] {
			status = "APPLIED"
		}
		log.Printf("[%s] Migration %d: %s", status, migration.Version, migration.Name)
	}

	// テーブル一覧も表示
	result, err := m.client.ListTables(ctx, &dynamodb.ListTablesInput{})
	if err != nil {
		return err
	}

	log.Println("\nExisting Tables:")
	for _, tableName := range result.TableNames {
		log.Printf("✓ Table exists: %s", tableName)
	}

	return nil
}
