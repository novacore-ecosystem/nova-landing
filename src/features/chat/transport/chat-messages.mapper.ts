/** Message as the chat service sends it; enums arrive as names ("Guest", "Text") */
export interface RawChatMessageDto {
  id: string;
  conversationId: string;
  senderId?: string | null;
  senderType: string;
  sequence: number;
  type: string;
  content: string;
  format: string;
  createdAt: string;
}
