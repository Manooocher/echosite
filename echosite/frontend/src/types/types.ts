export type Message = {
  id: string;           // message ID
  username: string;     // sender username
  content: string;      // message content
  timestamp: string;    // sent time
  seen: boolean;        // seen tick
  delivered: boolean;   // sent tick
  isSelf: boolean;      // if the message is sent by the current user
  profileUrl?: string; // sender profile picture URL
  type?: "text" | "image" | "voice"; // message type
  imageUrl?: string;   // image URL for image messages
  voiceUrl?: string;   // voice URL for voice messages
  voiceDuration?: number; // voice duration in seconds
};

export type Chat = {
  id: string;
  type: "private" | "group";
  name: string;         // group name or contact name
  profileUrl?: string;   // profile picture URL
  members?: number;     // number of members for group chats
  lastMessage?: Message;
  lastSeen?: string;
};
