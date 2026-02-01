import { Message as ApiMessage } from "../services/api";
import { Message as FrontendMessage } from "../types/types";

/**
 * Convert API Message to Frontend Message format
 */
export function mapApiMessageToFrontend(
  apiMessage: ApiMessage,
  currentUserId?: number
): FrontendMessage {
  return {
    id: apiMessage.id,
    username: apiMessage.username,
    content: apiMessage.content,
    timestamp: (apiMessage as any).created_at || apiMessage.timestamp,
    seen: apiMessage.seen,
    delivered: apiMessage.delivered,
    isSelf: currentUserId ? apiMessage.user_id === currentUserId : false,
    type: apiMessage.message_type,
    imageUrl: apiMessage.image_url,
    voiceUrl: apiMessage.voice_url,
    voiceDuration: apiMessage.voice_duration,
  };
}

/**
 * Convert multiple API Messages to Frontend Messages
 */
export function mapApiMessagesToFrontend(
  apiMessages: ApiMessage[],
  currentUserId?: number
): FrontendMessage[] {
  return apiMessages.map(msg => mapApiMessageToFrontend(msg, currentUserId));
}

