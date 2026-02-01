import { Chat } from "../types/types";

interface ChatHeaderProps {
  chat: Chat;
}

function ChatHeader({ chat }: ChatHeaderProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusText = () => {
    if (chat.type === "group") {
      return `${chat.members || 0} members`;
    }
    if (chat.lastSeen === "Online") {
      return "Online";
    }
    if (chat.lastSeen === "recently") {
      return "Recently online";
    }
    return chat.lastSeen || "Online";
  };

  return (
    <div className="chat-header">
      <div className="chat-header-left">
        {chat.type === "group" && (
          <div className="chat-header-avatar">
            {chat.profileUrl ? (
              <img src={chat.profileUrl} alt={chat.name} />
            ) : (
              <div className="avatar-placeholder">
                {getInitials(chat.name)}
              </div>
            )}
          </div>
        )}
        <div className="chat-header-info">
          <div className="chat-header-name">{chat.name}</div>
          <div className="chat-header-status">{getStatusText()}</div>
        </div>
      </div>
      <div className="chat-header-actions">
        <button className="header-action-btn" title="Search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
        </button>
        <button className="header-action-btn" title="Menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="19" cy="12" r="1"></circle>
            <circle cx="5" cy="12" r="1"></circle>
          </svg>
        </button>
      </div>
    </div>
  );
}

export default ChatHeader;
