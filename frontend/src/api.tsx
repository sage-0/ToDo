const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-production-api.com/api' 
  : 'http://localhost:8080/api';

// 共通のHTTPクライアント設定
class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// APIクライアントのインスタンスを作成
export const apiClient = new ApiClient(API_BASE_URL);

// Todo関連のAPI関数
export interface TodoResponse {
  id: number;
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  status: "未完了" | "完了";
  created_at: string;
  updated_at: string;
}

export interface CreateTodoRequest {
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
}

export interface UpdateTodoRequest extends CreateTodoRequest {
  status?: "未完了" | "完了";
}

// Todo API関数
export const todoApi = {
  // 全てのTodoを取得
  async getAllTodos(): Promise<TodoResponse[]> {
    return apiClient.get<TodoResponse[]>('/todos');
  },

  // 特定のTodoを取得
  async getTodoById(id: number): Promise<TodoResponse> {
    return apiClient.get<TodoResponse>(`/todos/${id}`);
  },

  // 新しいTodoを作成
  async createTodo(todo: CreateTodoRequest): Promise<TodoResponse> {
    return apiClient.post<TodoResponse>('/todos', todo);
  },

  // Todoを更新
  async updateTodo(id: number, todo: UpdateTodoRequest): Promise<TodoResponse> {
    return apiClient.put<TodoResponse>(`/todos/${id}`, todo);
  },

  // Todoを削除
  async deleteTodo(id: number): Promise<void> {
    return apiClient.delete<void>(`/todos/${id}`);
  },

  // Todoのステータスを切り替え
  async toggleTodoStatus(id: number): Promise<TodoResponse> {
    return apiClient.put<TodoResponse>(`/todos/${id}/toggle`);
  },
};

// 認証関連のAPI関数
export interface SignInRequest {
  username: string;
  password: string;
}

export interface SignInResponse {
  token: string;
  user: {
    id: number;
    username: string;
  };
}

export const authApi = {
  // サインイン
  async signIn(credentials: SignInRequest): Promise<SignInResponse> {
    const response = await apiClient.post<SignInResponse>('/auth/signin', credentials);
    // トークンをAPIクライアントに設定
    apiClient.setToken(response.token);
    return response;
  },

  // サインアウト
  async signOut(): Promise<void> {
    await apiClient.post<void>('/auth/signout');
    apiClient.setToken(null);
  },

  // トークンの検証
  async verifyToken(token: string): Promise<boolean> {
    try {
      apiClient.setToken(token);
      await apiClient.get('/auth/verify');
      return true;
    } catch {
      apiClient.setToken(null);
      return false;
    }
  },
};

// エラーハンドリング用のヘルパー
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: Response
  ) {
    super(message);
    this.name = 'ApiError';
  }
}