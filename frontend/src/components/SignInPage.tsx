import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SignInPageProps {
  onSignIn: (token: string) => void;
}

export function SignInPage({ onSignIn }: SignInPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // バックエンドがないため、モック認証処理
    setTimeout(() => {
      if (username.trim() && password.trim()) {
        // 簡単なモック認証（実際の認証ではありません）
        const mockToken = `mock-token-${Date.now()}`;
        onSignIn(mockToken);
        navigate('/todos');
      } else {
        setError("ユーザー名とパスワードを入力してください");
      }
      setIsLoading(false);
    }, 1000); // 1秒の遅延でAPI呼び出しをシミュレート

    // 本来のバックエンド処理（コメントアウト）
    /*
    try {
      const response = await fetch("http://localhost:8080/api/signin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        onSignIn(data.token);
      } else {
        const errorData = await response.text();
        onError(errorData || "サインインに失敗しました");
      }
    } catch (error) {
      onError("ネットワークエラーが発生しました");
    } finally {
      setIsLoading(false);
    }
    */
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-800">
            サインイン画面
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">ユーザー名</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ユーザー名を入力"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">パスワード</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="パスワードを入力"
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-green-500 hover:bg-green-600"
              disabled={isLoading}
            >
              {isLoading ? "サインイン中..." : "サインイン"}
            </Button>
          </form>
          <div className="mt-4 text-sm text-gray-600 text-center">
            <p>テスト用サインイン情報:</p>
            <p>ユーザー名: user / パスワード: password</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
