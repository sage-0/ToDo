# Nginxリバースプロキシを使用したCORSレス構成

## アーキテクチャ
```
ブラウザ → Nginx(9000) → フロントエンド(3001) or バックエンド(8080)
```

## 動作確認手順

1. **Nginxを起動**
   ```bash
   docker-compose -f .devcontainer/compose.yml up nginx -d
   ```

2. **バックエンドを起動**
   ```bash
   cd backend && go run .
   ```

3. **フロントエンドを起動**
   ```bash
   cd frontend && bun dev
   ```

4. **アクセス**
   - アプリ: http://localhost:9000 
   - フロントエンド直接: http://localhost:3001
   - バックエンド直接: http://localhost:8080
   - API経由: http://localhost:9000/api/todo

## メリット
- ✅ CORS設定不要
- ✅ 本番環境と似た構成
- ✅ フロントエンド・バックエンドの独立開発可能
- ✅ ホットリロード維持
- ✅ 単一ポートでアクセス

## 注意点
- フロントエンドのAPI_BASE_URLが`http://localhost:9000/api`に変更済み
- バックエンドのCORS設定を削除済み
- Nginxが `/api/*` を `/todo` 等にリライト
