import ChatListItem from "./ChatListItem";
import { Chat } from "../types/types";

interface ChatListProps {
  chats: Chat[];
  onSelect: (chat: Chat) => void;
  selectedChatId?: string;
}

function ChatList({ chats, onSelect, selectedChatId }: ChatListProps) {
  return (
    <div className="chat-list">
      {chats.length === 0 ? (
        <div className="chat-list-empty">
          <p>No chats found</p>
        </div>
      ) : (
        chats.map((chat) => (
          <ChatListItem 
            key={chat.id} 
            chat={chat} 
            onClick={() => onSelect(chat)}
            isSelected={chat.id === selectedChatId}
          />
        ))
      )}
    </div>
  );
}

export default ChatList;
