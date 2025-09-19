package database

import (
    "context"
    "github.com/aws/aws-sdk-go-v2/aws"
    "github.com/aws/aws-sdk-go-v2/config"
    "github.com/aws/aws-sdk-go-v2/service/dynamodb"
)

func InitializeDynamoClient() (*dynamodb.Client, error) {
    // 開発環境用の設定
    cfg, err := config.LoadDefaultConfig(context.TODO(),
        config.WithRegion("ap-northeast-1"),
    )
    if err != nil {
        return nil, err
    }

    // DynamoDB Local用のエンドポイントを設定
    client := dynamodb.NewFromConfig(cfg, func(o *dynamodb.Options) {
        o.BaseEndpoint = aws.String("http://localhost:8000")
    })

    return client, nil
}
