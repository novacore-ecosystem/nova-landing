/** Look of the chat box, read from the template picked by the code on the embed address */
export interface EmbedChatSettings {
  title: string;
  welcome: string;
  primary: string;
  radius: number;
  fontSize: number;
}

export const DEFAULT_EMBED_CHAT_SETTINGS: EmbedChatSettings = {
  title: "Chat with us",
  welcome: "Leave your name and we will answer as soon as we can.",
  primary: "#0a84ff",
  radius: 12,
  fontSize: 14,
};

export interface GuestChatSession {
  accessToken: string;
  contactId: string;
  conversationId: string;
  expiresAt: string;
}
