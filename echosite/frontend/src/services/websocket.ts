export interface WebSocketMessage {
    type: 'message' | 'error';
    data?: any;
    error?: string;
  }
  
  export type MessageHandler = (message: WebSocketMessage) => void;
  
  class WebSocketService {
    private ws: WebSocket | null = null;
    private chatId: string | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private handlers: MessageHandler[] = [];
  
    connect(chatId: string) {
      if (this.ws && this.chatId === chatId) {
        return; // Already connected to this chat
      }
  
      this.disconnect();
      this.chatId = chatId;
  
      const wsUrl = `ws://localhost:8000/ws/chat/${chatId}/`;
      this.ws = new WebSocket(wsUrl);
  
      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
      };
  
      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handlers.forEach(handler => handler(message));
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
  
      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
  
      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.attemptReconnect();
      };
    }
  
    disconnect() {
      if (this.ws) {
        this.ws.close();
        this.ws = null;
        this.chatId = null;
      }
    }
  
    sendMessage(content: string, type: 'text' | 'image' | 'voice' = 'text', 
                imageUrl?: string, voiceUrl?: string, voiceDuration?: number) {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          type: type,
          content: content,
          image_url: imageUrl,
          voice_url: voiceUrl,
          voice_duration: voiceDuration,
        }));
      }
    }
  
    onMessage(handler: MessageHandler) {
      this.handlers.push(handler);
      return () => {
        this.handlers = this.handlers.filter(h => h !== handler);
      };
    }
  
    private attemptReconnect() {
      if (this.reconnectAttempts < this.maxReconnectAttempts && this.chatId) {
        this.reconnectAttempts++;
        setTimeout(() => {
          console.log(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          this.connect(this.chatId!);
        }, 1000 * this.reconnectAttempts);
      }
    }
  }
  
  export const wsService = new WebSocketService();