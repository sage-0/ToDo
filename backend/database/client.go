package database

import (
    "context"
    "github.com/aws/aws-sdk-go-v2/aws"
    "github.com/aws/aws-sdk-go-v2/config"
    "github.com/aws/aws-sdk-go-v2/service/dynamodb"
)

func InitializeDynamoClient() (*dynamodb.Client, error) {
    // 開発環境用の設定
    customResolver := aws.EndpointResolverWithOptionsFunc(func(service, region string, options ...interface{}) (aws.Endpoint, error) {
        if service == dynamodb.ServiceID {
            return aws.Endpoint{
                PartitionID:   "aws",
                URL:           "http://localhost:8000", // DynamoDB Local
                SigningRegion: "ap-northeast-1",
            }, nil
        }
        return aws.Endpoint{}, &aws.EndpointNotFoundError{}
    })

    cfg, err := config.LoadDefaultConfig(context.TODO(),
        config.WithRegion("ap-northeast-1"),
        config.WithEndpointResolverWithOptions(customResolver),
    )
    if err != nil {
        return nil, err
    }

    return dynamodb.NewFromConfig(cfg), nil
}