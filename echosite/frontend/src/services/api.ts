const API_BASE_URL = 'http://localhost:8000/api/chat';

export interface Chat {
  id: string;
  type: 'private' | 'group';
  name: string;
  profile_url?: string;
  members_count?: number;
  last_message?: Message;
  last_seen?: string;
}

export interface Message {
  id: string;
  username: string;
  user_id: number;
  content: string;
  message_type: 'text' | 'image' | 'voice';
  image_url?: string;
  voice_url?: string;
  voice_duration?: number;
  timestamp?: string;  // Optional for backward compatibility
  created_at?: string;  // Django uses created_at
  seen: boolean;
  delivered: boolean;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      credentials: 'include', // for session authentication
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      // Get error details
      const errorData = await response.json().catch(() => ({ error: response.statusText }));
      
      // Don't throw for 401/403 in getCurrentUser - let it return null
      if (endpoint === '/user/' && (response.status === 401 || response.status === 403)) {
        throw new Error('Unauthorized');
      }
      
      // For other endpoints, provide detailed error
      const errorMessage = errorData.error || errorData.detail || `API Error: ${response.statusText}`;
      throw new Error(errorMessage);
    }

    return response.json();
  }

  // Auth APIs
  async login(username: string, password: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/login/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Login failed' }));
      throw new Error(error.error || error.detail || 'Login failed');
    }

    return response.json();
  }

  async getCurrentUser(): Promise<{ id: number; username: string } | null> {
    try {
      return await this.request<{ id: number; username: string }>('/user/');
    } catch (error: any) {
      // Don't log connection errors as errors - they're expected when server is down
      if (error.message && error.message.includes('Failed to fetch')) {
        console.warn("Django server is not running. Please start it with: python manage.py runserver");
      } else {
        console.error("Failed to get current user:", error);
      }
      return null;
    }
  }

  async logout(): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/logout/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Logout failed');
    }
  }

  // Chat APIs
  async getChats(): Promise<Chat[]> {
    const response = await this.request<any>('/chats/');
    // Handle paginated response
    if (response.results && Array.isArray(response.results)) {
      return response.results;
    }
    // Handle non-paginated response (array)
    if (Array.isArray(response)) {
      return response;
    }
    // Fallback to empty array
    console.warn('Unexpected response format from getChats:', response);
    return [];
  }

  async createChat(
    type: 'private' | 'group',
    name: string,
    memberIds?: number[],
    profileUrl?: string
  ): Promise<Chat> {
    return this.request<Chat>('/chats/', {
      method: 'POST',
      body: JSON.stringify({
        type,
        name,
        member_ids: memberIds || [],
        profile_url: profileUrl,
      }),
    });
  }

  async getChat(chatId: string): Promise<Chat> {
    return this.request<Chat>(`/chats/${chatId}/`);
  }

  async getChatMessages(chatId: string, page: number = 1): Promise<{
    results: Message[];
    count: number;
    next: string | null;
    previous: string | null;
  }> {
    const response = await this.request<any>(`/chats/${chatId}/messages/?page=${page}`);
    
    // Handle paginated response
    if (response.results && Array.isArray(response.results)) {
      return {
        results: response.results,
        count: response.count || response.results.length,
        next: response.next || null,
        previous: response.previous || null,
      };
    }
    
    // Handle non-paginated response (array)
    if (Array.isArray(response)) {
      return {
        results: response,
        count: response.length,
        next: null,
        previous: null,
      };
    }
    
    // Fallback to empty array
    console.warn('Unexpected response format from getChatMessages:', response);
    return {
      results: [],
      count: 0,
      next: null,
      previous: null,
    };
  }

  async sendMessage(
    chatId: string,
    content: string,
    type: 'text' | 'image' | 'voice' = 'text',
    imageFile?: File,
    voiceFile?: File,
    voiceDuration?: number
  ): Promise<Message> {
    if (type === 'image' && imageFile) {
      return this.sendImageMessage(chatId, content, imageFile);
    }
    
    if (type === 'voice' && voiceFile) {
      return this.sendVoiceMessage(chatId, voiceFile, voiceDuration || 0);
    }

    return this.request<Message>(`/chats/${chatId}/send_message/`, {
      method: 'POST',
      body: JSON.stringify({ content, message_type: type }),
    });
  }

  private async sendImageMessage(
    chatId: string,
    caption: string,
    imageFile: File
  ): Promise<Message> {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('content', caption || 'Photo');
    formData.append('message_type', 'image');

    const response = await fetch(
      `${API_BASE_URL}/chats/${chatId}/send_message/`,
      {
        method: 'POST',
        credentials: 'include',
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
  }

  private async sendVoiceMessage(
    chatId: string,
    voiceFile: File,
    duration: number
  ): Promise<Message> {
    const formData = new FormData();
    formData.append('voice', voiceFile);
    formData.append('content', 'Voice message');
    formData.append('message_type', 'voice');
    formData.append('voice_duration', duration.toString());

    const response = await fetch(
      `${API_BASE_URL}/chats/${chatId}/send_message/`,
      {
        method: 'POST',
        credentials: 'include',
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
  }
}

export const apiService = new ApiService();