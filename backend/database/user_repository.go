package database

import (
    "context"
    "backend/models"
    "github.com/aws/aws-sdk-go-v2/aws"
    "github.com/aws/aws-sdk-go-v2/service/dynamodb"
    "github.com/aws/aws-sdk-go-v2/service/dynamodb/types"
    "github.com/aws/aws-sdk-go-v2/feature/dynamodb/attributevalue"
)

type UserRepository struct {
    client    *dynamodb.Client
    tableName string
}

func NewUserRepository(client *dynamodb.Client) *UserRepository {
    return &UserRepository{
        client:    client,
        tableName: "users",
    }
}

// ユーザー作成
func (r *UserRepository) CreateUser(ctx context.Context, user *models.User) error {
    item, err := attributevalue.MarshalMap(user)
    if err != nil {
        return err
    }

    _, err = r.client.PutItem(ctx, &dynamodb.PutItemInput{
        TableName: aws.String(r.tableName),
        Item:      item,
    })
    return err
}

// ユーザー取得
func (r *UserRepository) GetUser(ctx context.Context, userID string) (*models.User, error) {
    result, err := r.client.GetItem(ctx, &dynamodb.GetItemInput{
        TableName: aws.String(r.tableName),
        Key: map[string]types.AttributeValue{
            "userID": &types.AttributeValueMemberS{Value: userID},
        },
    })
    if err != nil {
        return nil, err
    }

    if result.Item == nil {
        return nil, nil // ユーザーが見つからない
    }

    var user models.User
    err = attributevalue.UnmarshalMap(result.Item, &user)
    if err != nil {
        return nil, err
    }

    return &user, nil
}