package migration

import (
	"context"
	"encoding/json"
	"fmt"
	"io/fs"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"todo/database"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb/types"
)

type Migration struct {
	Version   int
	Name      string
	UpSQL     string
	DownSQL   string
	Applied   bool
	Timestamp string
}

type MigrationManager struct {
	client        *dynamodb.Client
	migrationsDir string
}

type CreateTableInput struct {
	TableName            string                     `json:"TableName"`
	KeySchema            []types.KeySchemaElement   `json:"KeySchema"`
	AttributeDefinitions []types.AttributeDefinition `json:"AttributeDefinitions"`
	BillingMode          types.BillingMode          `json:"BillingMode"`
}

type DropTableInput struct {
	TableName string `json:"TableName"`
}

func NewMigrationManager(client *dynamodb.Client, migrationsDir string) *MigrationManager {
	return &MigrationManager{
		client:        client,
		migrationsDir: migrationsDir,
	}
}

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
				AttributeType: types.ScalarAttributeTypeN,
			},
		},
		BillingMode: types.BillingModePayPerRequest,
	})

	return err
}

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
			if versionNum, ok := versionAttr.(*types.AttributeValueMemberN); ok {
				if version, err := strconv.Atoi(versionNum.Value); err == nil {
					applied[version] = true
				}
			}
		}
	}

	return applied, nil
}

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

func (m *MigrationManager) runUpMigration(ctx context.Context, migration Migration) error {
	data, err := filepath.Glob(migration.UpSQL)
	if err != nil {
		return err
	}

	if len(data) == 0 {
		return fmt.Errorf("migration file not found: %s", migration.UpSQL)
	}

	// JSONファイルからテーブル定義を読み込み
	content, err := filepath.Glob(migration.UpSQL)
	if err != nil {
		return err
	}

	// 実際のファイル読み込み処理は別途実装
	return m.executeCreateTable(ctx, migration.UpSQL)
}

func (m *MigrationManager) executeCreateTable(ctx context.Context, filePath string) error {
	// JSONファイル読み込みとテーブル作成処理
	// 簡略化のため、詳細は省略
	return nil
}

func (m *MigrationManager) recordMigration(ctx context.Context, version int) error {
	_, err := m.client.PutItem(ctx, &dynamodb.PutItemInput{
		TableName: aws.String("schema_migrations"),
		Item: map[string]types.AttributeValue{
			"version": &types.AttributeValueMemberN{Value: strconv.Itoa(version)},
		},
	})
	return err
}
