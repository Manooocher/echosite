import { Message as MessageType } from "../types/types";
import { formatTime } from "../utils/dateFormat";

interface MessageProps {
  message: MessageType;
  isGroupChat?: boolean;
}

function Message({ message, isGroupChat = false }: MessageProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={`message-wrapper ${message.isSelf ? "self" : "other"}`}>
      {!message.isSelf && isGroupChat && (
        <div className="message-avatar">
          {message.profileUrl ? (
            <img src={message.profileUrl} alt={message.username} />
          ) : (
            <div className="avatar-placeholder small">
              {getInitials(message.username)}
            </div>
          )}
        </div>
      )}
      <div className={`message ${message.isSelf ? "self" : "other"}`}>
        {!message.isSelf && (
          <div className="message-username">{message.username}</div>
        )}
        <div className="message-content">
          {message.type === "image" && message.imageUrl && (
            <div className="message-image">
              <img src={message.imageUrl} alt={message.content} />
            </div>
          )}
          {message.type === "voice" && message.voiceUrl && (
            <div className="message-voice">
              <audio controls src={message.voiceUrl} />
              <span className="voice-duration">
                {message.voiceDuration ? `${Math.floor(message.voiceDuration / 60)}:${(message.voiceDuration % 60).toString().padStart(2, '0')}` : '0:00'}
              </span>
            </div>
          )}
          {message.type !== "image" && message.type !== "voice" && (
            <p>{message.content}</p>
          )}
          {message.type === "image" && message.content && message.content !== "Photo" && (
            <p className="image-caption">{message.content}</p>
          )}
          <div className="message-meta">
            <span className="message-time">{formatTime(message.timestamp)}</span>
            {message.isSelf && (
              <span className={`message-status ${message.seen ? 'seen' : message.delivered ? 'delivered' : 'sending'}`}>
                {message.seen ? (
                  <svg width="16" height="16" viewBox="0 0 16 15" fill="none">
                    <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.063-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z" fill="currentColor"/>
                  </svg>
                ) : message.delivered ? (
                  <svg width="16" height="16" viewBox="0 0 16 15" fill="none">
                    <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.063-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z" fill="currentColor"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 15" fill="none">
                    <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.063-.512z" fill="currentColor"/>
                  </svg>
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Message;