import { endpoint, HttpMethods } from "@novacore-ecosystem/frontend-foundation";

import { httpClient } from "@/shared/lib/api/client";

/** Chat service endpoints for a signed-in end user, declared with the foundation's `endpoint()` helper */
const ChatEndpoints = {
  startConversation: endpoint<{ reason?: string }, string>({ method: HttpMethods.Post, path: "/chat/support/conversations" }),
  sendMessage: endpoint<
    { id: string; clientMessageId: string; type: string; content: string; format: string },
    { id: string }
  >({ method: HttpMethods.Post, path: "/chat/conversations/:id/messages" }),
  getConversation: endpoint<{ id: string }, { status: string }>({ method: HttpMethods.Get, path: "/chat/conversations/:id" }),
} as const;

export const authenticatedChatService = {
  startConversation(reason?: string): Promise<string> {
    return httpClient.execute(ChatEndpoints.startConversation, { reason: reason?.trim() || undefined });
  },

  /** The message is also pushed over the hub, so the returned id marks it as sent by this visitor */
  sendMessage(conversationId: string, content: string): Promise<{ id: string }> {
    return httpClient.execute(ChatEndpoints.sendMessage, {
      id: conversationId,
      clientMessageId: crypto.randomUUID(),
      type: "Text",
      content,
      format: "PlainText",
    });
  },

  async getStatus(conversationId: string): Promise<"open" | "closed"> {
    const { status } = await httpClient.execute(ChatEndpoints.getConversation, { id: conversationId });
    return status === "Closed" ? "closed" : "open";
  },
};
