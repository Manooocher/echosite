import { Chat } from "../types/types";
import { formatTimeShort } from "../utils/dateFormat";

interface ChatListItemProps {
  chat: Chat;
  onClick: () => void;
  isSelected?: boolean;
}

function ChatListItem({ chat, onClick, isSelected }: ChatListItemProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatLastMessage = () => {
    if (!chat.lastMessage) return null;
    const prefix = chat.lastMessage.isSelf ? "You: " : "";
    const content = chat.lastMessage.content.length > 30 
      ? chat.lastMessage.content.substring(0, 30) + "..."
      : chat.lastMessage.content;
    return prefix + content;
  };

  return (
    <div 
      className={`chat-list-item ${isSelected ? 'selected' : ''}`} 
      onClick={onClick}
    >
      <div className="chat-avatar">
        {chat.profileUrl ? (
          <img src={chat.profileUrl} alt={chat.name} />
        ) : (
          <div className="avatar-placeholder">
            {getInitials(chat.name)}
          </div>
        )}
        {chat.type === "private" && chat.lastSeen === "Online" && (
          <div className="online-indicator"></div>
        )}
      </div>
      <div className="chat-item-content">
        <div className="chat-item-header">
          <div className="chat-item-name">{chat.name}</div>
          {chat.lastMessage && (
            <div className="chat-item-time">
              {formatTimeShort(chat.lastMessage.timestamp)}
            </div>
          )}
        </div>
        <div className="chat-item-footer">
          {chat.lastMessage ? (
            <div className="chat-item-preview">{formatLastMessage()}</div>
          ) : (
            <div className="chat-item-preview empty">No messages</div>
          )}
          {chat.type === "group" && chat.members && (
            <div className="chat-item-badge">{chat.members}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatListItem;
