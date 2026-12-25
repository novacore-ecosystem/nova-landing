import type { ChatGateway, ChatMessage } from "@novacore-ecosystem/frontend-foundation/chat";

import { env } from "@/shared/lib/env";

import { createMockChatGateway, mockGuestSession } from "./embed-chat.mock";
import {
  DEFAULT_EMBED_CHAT_SETTINGS,
  type EmbedChatSettings,
  type GuestChatSession,
} from "./embed-chat.types";

interface Envelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}

async function call<T>(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    method: options.method ?? "GET",
    credentials: "omit",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const envelope = (await response.json().catch(() => null)) as Envelope<T> | null;
  if (!response.ok || !envelope?.success) throw new Error(envelope?.message ?? "Request failed");

  return envelope.data as T;
}

/** Settings of the template for a code; an unknown or missing template shows the built-in look */
export async function fetchEmbedChatSettings(code: string | null): Promise<EmbedChatSettings> {
  try {
    const query = code ? `?code=${encodeURIComponent(code)}` : "";
    const template = await call<{ settings: string }>(`/content/public/embed-templates/Chat${query}`);
    const parsed = JSON.parse(template.settings) as Partial<EmbedChatSettings>;

    return { ...DEFAULT_EMBED_CHAT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_EMBED_CHAT_SETTINGS;
  }
}

export async function startGuestChat(input: {
  displayName: string;
  phone?: string;
  reason?: string;
}): Promise<GuestChatSession> {
  if (env.chatMock) return mockGuestSession();

  const guest = await call<{ contactId: string; accessToken: string; expiresAt: string }>(
    "/chat/guest-sessions",
    {
      method: "POST",
      body: {
        displayName: input.displayName.trim(),
        phone: input.phone?.trim() || undefined,
      },
    },
  );
  const conversationId = await call<string>("/chat/support/conversations", {
    method: "POST",
    token: guest.accessToken,
    body: { reason: input.reason?.trim() || undefined },
  });

  return { ...guest, conversationId };
}

/** Whether a stored session still answers; false when the conversation is gone or closed */
export async function isChatOpen(session: GuestChatSession): Promise<boolean> {
  if (env.chatMock) return true;

  try {
    const conversation = await call<{ status: string }>(
      `/chat/conversations/${session.conversationId}`,
      { token: session.accessToken },
    );

    return conversation.status !== "Closed";
  } catch {
    return false;
  }
}

/** Gateway of the shared chat core for one guest session */
export function createGuestChatGateway(token: string): ChatGateway {
  if (env.chatMock) return createMockChatGateway();

  return {
    listMessages: ({ conversationId, beforeSequence, afterSequence, limit }) => {
      const query = new URLSearchParams({ limit: String(limit) });
      if (beforeSequence !== undefined) query.set("beforeSequence", String(beforeSequence));
      if (afterSequence !== undefined) query.set("afterSequence", String(afterSequence));

      return call<ChatMessage[]>(`/chat/conversations/${conversationId}/messages?${query}`, { token });
    },
    sendMessage: ({ conversationId, clientMessageId, content }) =>
      call<ChatMessage>(`/chat/conversations/${conversationId}/messages`, {
        method: "POST",
        token,
        body: { clientMessageId, type: "Text", content },
      }),
    recallMessage: async (messageId) => {
      await call<unknown>(`/chat/messages/${messageId}/recall`, { method: "POST", token });
    },
    react: async (messageId, type) => {
      if (type === null) {
        await call<unknown>(`/chat/messages/${messageId}/reaction`, { method: "DELETE", token });

        return;
      }

      await call<unknown>(`/chat/messages/${messageId}/reaction`, {
        method: "PUT",
        token,
        body: { type },
      });
    },
  };
}
