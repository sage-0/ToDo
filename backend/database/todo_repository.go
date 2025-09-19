package database

import (
	"context"
	"strconv"
	"todo/models"
	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb/types"
	"github.com/aws/aws-sdk-go-v2/feature/dynamodb/attributevalue"
)

type TodoRepository struct {
	client    *dynamodb.Client
	tableName string
}

func NewTodoRepository(client *dynamodb.Client) *TodoRepository {
	return &TodoRepository{
		client:    client,
		tableName: "todos",
	}
}

// Todo作成
func (r *TodoRepository) CreateTodo(ctx context.Context, todo *models.Todo) error {
	item, err := attributevalue.MarshalMap(todo)
	if err != nil {
		return err
	}

	_, err = r.client.PutItem(ctx, &dynamodb.PutItemInput{
		TableName: aws.String(r.tableName),
		Item:      item,
	})
	return err
}

// Todo取得
func (r *TodoRepository) GetTodo(ctx context.Context, userID string, todoID int) (*models.Todo, error) {
	result, err := r.client.GetItem(ctx, &dynamodb.GetItemInput{
		TableName: aws.String(r.tableName),
		Key: map[string]types.AttributeValue{
			"userID": &types.AttributeValueMemberS{Value: userID},
			"todoID": &types.AttributeValueMemberN{Value: strconv.Itoa(todoID)},
		},
	})
	if err != nil {
		return nil, err
	}

	if result.Item == nil {
		return nil, nil // Todoが見つからない
	}

	var todo models.Todo
	err = attributevalue.UnmarshalMap(result.Item, &todo)
	if err != nil {
		return nil, err
	}

	return &todo, nil
}

// ユーザーのTodo一覧取得
func (r *TodoRepository) GetTodosByUserID(ctx context.Context, userID string) ([]models.Todo, error) {
	result, err := r.client.Query(ctx, &dynamodb.QueryInput{
		TableName: aws.String(r.tableName),
		KeyConditionExpression: aws.String("userID = :userID"),
		ExpressionAttributeValues: map[string]types.AttributeValue{
			":userID": &types.AttributeValueMemberS{Value: userID},
		},
	})
	if err != nil {
		return nil, err
	}

	var todos []models.Todo
	err = attributevalue.UnmarshalListOfMaps(result.Items, &todos)
	if err != nil {
		return nil, err
	}

	return todos, nil
}

// Todo更新
func (r *TodoRepository) UpdateTodo(ctx context.Context, todo *models.Todo) error {
	item, err := attributevalue.MarshalMap(todo)
	if err != nil {
		return err
	}

	_, err = r.client.PutItem(ctx, &dynamodb.PutItemInput{
		TableName: aws.String(r.tableName),
		Item:      item,
	})
	return err
}
// Todo削除
func (r *TodoRepository) DeleteTodo(ctx context.Context, userID string, todoID string) error {
	_, err := r.client.DeleteItem(ctx, &dynamodb.DeleteItemInput{
		TableName: aws.String(r.tableName),
		Key: map[string]types.AttributeValue{
			"userID": &types.AttributeValueMemberS{Value: userID},
			"todoID": &types.AttributeValueMemberN{Value: todoID},
		},
	})
	return err
}
