import type { ChatGateway, ChatMessage } from "@novacore-ecosystem/frontend-foundation/chat";

import type { GuestChatSession } from "./embed-chat.types";

const REPLY_DELAY_MS = 1200;

const REPLIES = [
  "Hi, thanks for reaching out. How can we help?",
  "Got it, let me check that for you.",
  "Could you share your order number?",
  "Thank you, an agent will follow up shortly.",
];

const messages: ChatMessage[] = [];
const listeners = new Set<(message: ChatMessage) => void>();

function build(
  conversationId: string,
  senderType: ChatMessage["senderType"],
  content: string,
  clientMessageId: string,
): ChatMessage {
  const sequence = messages.length + 1;

  return {
    id: `mock-msg-${sequence}`,
    conversationId,
    sequence,
    senderId: senderType === "Guest" ? "mock-contact" : "mock-agent",
    senderType,
    clientMessageId,
    type: "Text",
    content,
    status: "Active",
    createdAt: new Date().toISOString(),
    attachments: [],
    reactions: [],
  };
}

/** Review mode session that needs no backend */
export function mockGuestSession(): GuestChatSession {
  return {
    accessToken: "mock-token",
    contactId: "mock-contact",
    conversationId: "mock-conversation",
    expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
  };
}

/** Delivers agent replies to the open chat, like the hub does */
export function listenMockReplies(onReply: (message: ChatMessage) => void): () => void {
  listeners.add(onReply);

  return () => listeners.delete(onReply);
}

/** In-memory gateway; each guest message gets a canned agent reply after a short delay */
export function createMockChatGateway(): ChatGateway {
  return {
    listMessages: async ({ afterSequence, beforeSequence }) =>
      messages.filter(
        m => m.sequence > (afterSequence ?? 0) && m.sequence < (beforeSequence ?? Infinity),
      ),
    sendMessage: async ({ conversationId, clientMessageId, content }) => {
      const sent = build(conversationId, "Guest", content, clientMessageId);
      messages.push(sent);

      const reply = REPLIES[(messages.length / 2) % REPLIES.length | 0]!;
      setTimeout(() => {
        const answer = build(conversationId, "Agent", reply, `mock-reply-${messages.length}`);
        messages.push(answer);
        listeners.forEach(notify => notify(answer));
      }, REPLY_DELAY_MS);

      return sent;
    },
    recallMessage: async messageId => {
      const found = messages.find(m => m.id === messageId);
      if (found) found.status = "Recalled";
    },
    react: async () => undefined,
  };
}
