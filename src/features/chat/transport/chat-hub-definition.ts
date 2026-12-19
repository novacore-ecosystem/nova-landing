import { hub } from "@novacore-ecosystem/frontend-foundation/realtime";

import type { RawChatMessageDto } from "./chat-messages.mapper";

/** Push events of the chat hub; the hub is push-only, so there are no methods to invoke */
export interface ChatHubEvents extends Record<string, unknown> {
  "message.received": RawChatMessageDto;
  "conversation.changed": unknown;
}

export interface ChatHubMethods extends Record<string, { request: unknown; response: unknown }> {}

export const ChatHub = hub<ChatHubEvents, ChatHubMethods>({ name: "ChatHub" });
