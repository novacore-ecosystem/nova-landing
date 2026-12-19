import { createRealtimeClient, type RealtimeClient } from "@novacore-ecosystem/frontend-foundation/realtime";

import { env } from "@/shared/lib/env";

import type { ChatSession, ConversationLifecycleStatus, StartConversationInput } from "../types";
import type { ChatTransport } from "./chat-transport";
import { ChatHub } from "./chat-hub-definition";

const CHAT_BASE = `${env.apiBaseUrl}/chat`;

async function callChatService<T>(path: string, options: { method: "GET" | "POST"; token?: string; body?: unknown }): Promise<T> {
  const response = await fetch(`${CHAT_BASE}${path}`, {
    method: options.method,
    credentials: "omit",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) throw new Error(`Chat Service request failed (${response.status})`);
  const envelope = (await response.json()) as { success: boolean; message: string; data: T };
  if (!envelope.success) throw new Error(envelope.message || "Chat Service request failed");
  return envelope.data;
}

/**
 * Anonymous visitor chat: a guest session token, then a support conversation opened with that
 * token. Replies arrive over the chat hub, authenticated with the same guest token
 */
export class RestChatTransport implements ChatTransport {
  private client: RealtimeClient | null = null;
  private token: string | null = null;
  private conversationId: string | null = null;
  private readonly handlers = new Set<(content: string) => void>();
  private unsubscribe: (() => void) | null = null;

  async startConversation(input: StartConversationInput): Promise<ChatSession> {
    const guest = await callChatService<{ contactId: string; accessToken: string; expiresAt: string }>("/guest-sessions", {
      method: "POST",
      body: {
        displayName: input.displayName.trim(),
        email: input.email?.trim() || undefined,
        phone: input.phone.trim() || undefined,
      },
    });
    const conversationId = await callChatService<string>("/support/conversations", {
      method: "POST",
      token: guest.accessToken,
      body: { reason: input.reason?.trim() || undefined },
    });
    const session = { conversationId, accessToken: guest.accessToken };
    await this.listen(session);
    return session;
  }

  async sendMessage(session: ChatSession, content: string): Promise<void> {
    await callChatService(`/conversations/${session.conversationId}/messages`, {
      method: "POST",
      token: session.accessToken,
      body: { clientMessageId: crypto.randomUUID(), type: "Text", content, format: "PlainText" },
    });
  }

  /** Also the recovery probe of a stored session, so it reconnects the hub for that session */
  async getStatus(session: ChatSession): Promise<ConversationLifecycleStatus> {
    const response = await callChatService<{ status: string }>(`/conversations/${session.conversationId}`, {
      method: "GET",
      token: session.accessToken,
    });
    const status = response.status === "Closed" ? "closed" : "open";
    if (status === "open") await this.listen(session);
    return status;
  }

  onMessageReceived(handler: (content: string) => void): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  private async listen(session: ChatSession): Promise<void> {
    if (!session.accessToken || this.conversationId === session.conversationId) return;

    this.unsubscribe?.();
    await this.client?.disconnect();
    this.token = session.accessToken;
    this.conversationId = session.conversationId;
    const client = createRealtimeClient({
      hubUrl: env.chatHubUrl,
      tokenProvider: { getAccessToken: () => this.token },
    });
    this.client = client;
    this.unsubscribe = client.forHub(ChatHub).subscribe("message.received", (message) => {
      // The guest's own messages echo back; only replies from the other side are shown
      if (message.conversationId !== this.conversationId || message.senderType === "Guest") return;
      this.handlers.forEach((handler) => handler(message.content));
    });
    // A hub that is unreachable must not block starting the conversation
    await client.connect().catch(() => undefined);
  }
}
