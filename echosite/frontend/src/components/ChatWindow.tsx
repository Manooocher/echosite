import { useState, useEffect, useRef } from "react";
import ChatHeader from "./ChatHeader";
import ScrollToBottom from "./ScrollToBottom";
import MessageInput from "./MessageInput";
import Message from "./Message";
import { Message as MessageType, Chat } from "../types/types";
import { apiService, Message as ApiMessage } from "../services/api";
import { wsService } from "../services/websocket";
import { mapApiMessageToFrontend, mapApiMessagesToFrontend } from "../utils/messageMapper";

interface ChatWindowProps {
  chat: Chat;
}

function ChatWindow({ chat }: ChatWindowProps) {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const currentUserIdRef = useRef<number | null>(null);
  const imageFileRef = useRef<File | null>(null);
  const voiceFileRef = useRef<File | null>(null);

  // Load messages from API
  useEffect(() => {
    const loadMessages = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.getChatMessages(chat.id);
        
        // Ensure results is an array
        if (response && response.results && Array.isArray(response.results)) {
          const mappedMessages = mapApiMessagesToFrontend(response.results, currentUserIdRef.current || undefined);
          setMessages(mappedMessages);
        } else {
          console.warn('Invalid response format:', response);
          setMessages([]);
        }
      } catch (err) {
        console.error('Error loading messages:', err);
        setError('Failed to load messages');
        setMessages([]);
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, [chat.id]);

  // Connect WebSocket and listen for messages
  useEffect(() => {
    // Try to connect to WebSocket (non-blocking - app works without it)
    try {
      wsService.connect(chat.id);

      // Listen for new messages
      const unsubscribe = wsService.onMessage((wsMessage) => {
        if (wsMessage.type === 'message' && wsMessage.data) {
          const apiMsg = wsMessage.data as ApiMessage;
          const frontendMsg = mapApiMessageToFrontend(apiMsg, currentUserIdRef.current || undefined);
          
          // Avoid duplicates
          setMessages(prev => {
            const exists = prev.some(msg => msg.id === frontendMsg.id);
            if (exists) return prev;
            return [...prev, frontendMsg];
          });
        } else if (wsMessage.type === 'error') {
          // Don't show WebSocket errors to user - it's optional
          console.warn('WebSocket error (non-critical):', wsMessage.error);
        }
      });

      return () => {
        unsubscribe();
        wsService.disconnect();
      };
    } catch (err) {
      // WebSocket is optional - app works without it
      console.warn('WebSocket connection failed (non-critical):', err);
      return () => {};
    }
  }, [chat.id]);

  const addMessage = async (
    content: string,
    type: "text" | "image" | "voice" = "text",
    imageFile?: File,
    voiceFile?: File,
    voiceDuration?: number
  ) => {
    try {
      setError(null);
      
      // Send message via API
      const apiMessage = await apiService.sendMessage(
        chat.id,
        content,
        type,
        imageFile,
        voiceFile,
        voiceDuration
      );
      
      // Convert to frontend format
      const frontendMessage = mapApiMessageToFrontend(apiMessage, currentUserIdRef.current || undefined);
      
      // Add to messages (will also come via WebSocket, but we add optimistically)
      setMessages(prev => {
        const exists = prev.some(msg => msg.id === frontendMessage.id);
        if (exists) return prev;
        return [...prev, frontendMessage];
      });
    } catch (err: any) {
      console.error('Error sending message:', err);
      const errorMessage = err.message || 'Failed to send message';
      
      // Check if it's an authentication error
      if (errorMessage.includes('Unauthorized') || errorMessage.includes('Authentication')) {
        setError('You are not authenticated. Please logout and login again.');
      } else if (errorMessage.includes('not a member')) {
        setError('You are not a member of this chat. You can only send messages to chats you are a member of.');
      } else {
        setError(`Failed to send message: ${errorMessage}`);
      }
    }
  };

  const handleSend = (msg: { 
    username: string; 
    content: string;
    type?: "text" | "image" | "voice";
    imageUrl?: string;
    voiceUrl?: string;
    voiceDuration?: number;
  }) => {
    // Extract file from refs if available
    const imageFile = imageFileRef.current;
    const voiceFile = voiceFileRef.current;
    
    // Clear refs
    imageFileRef.current = null;
    voiceFileRef.current = null;

    addMessage(
      msg.content,
      msg.type || "text",
      imageFile || undefined,
      voiceFile || undefined,
      msg.voiceDuration
    );
  };

  const handleImageFile = (file: File) => {
    imageFileRef.current = file;
  };

  const handleVoiceFile = (file: File) => {
    voiceFileRef.current = file;
  };

  return (
    <div className="chat-window">
      <ChatHeader chat={chat} />
      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}
      <ScrollToBottom>
        {loading ? (
          <div className="messages-empty">
            <p>Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="messages-empty">
            <p>No messages yet</p>
            <span>Start a conversation!</span>
          </div>
        ) : (
          messages.map((msg) => (
            <Message key={msg.id} message={msg} isGroupChat={chat.type === "group"} />
          ))
        )}
      </ScrollToBottom>
      <MessageInput 
        onSend={handleSend}
        onImageFile={handleImageFile}
        onVoiceFile={handleVoiceFile}
      />
    </div>
  );
}

export default ChatWindow;