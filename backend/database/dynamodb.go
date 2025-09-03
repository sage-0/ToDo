package database

import (
    "context"
    "log"
    "os"
    "todo/models"

    "github.com/aws/aws-sdk-go-v2/aws"
    "github.com/aws/aws-sdk-go-v2/config"
    "github.com/aws/aws-sdk-go-v2/feature/dynamodb/attributevalue"
    "github.com/aws/aws-sdk-go-v2/service/dynamodb"
    "github.com/aws/aws-sdk-go-v2/service/dynamodb/types"
)

var DynamoClient *dynamodb.Client

func InitDynamoDB() {
    cfg, err := config.LoadDefaultConfig(context.TODO())
    if err != nil {
        log.Fatal("Failed to load AWS config:", err)
    }
    DynamoClient = dynamodb.NewFromConfig(cfg)
}

func FetchTodosByUserID(userID string) ([]models.Todo, error) {
    tableName := os.Getenv("DYNAMODB_TABLE_NAME")
    if tableName == "" {
        tableName = "ToDo"
    }

    input := &dynamodb.QueryInput{
        TableName:              aws.String(tableName),
        IndexName:              aws.String("userID-index"), // GSIを使用
        KeyConditionExpression: aws.String("userID = :userID"),
        ExpressionAttributeValues: map[string]types.AttributeValue{
            ":userID": &types.AttributeValueMemberS{Value: userID},
        },
    }

    result, err := DynamoClient.Query(context.TODO(), input)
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