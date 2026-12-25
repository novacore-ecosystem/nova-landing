import { createRealtimeClient } from "@novacore-ecosystem/frontend-foundation/realtime";
import type { ChatMessage, ChatStoreState } from "@novacore-ecosystem/frontend-foundation/chat";

import { env } from "@/shared/lib/env";

import { listenMockReplies } from "./embed-chat.mock";

/** Feeds the chat store from the hub with the guest token; returns the disconnect */
export function connectGuestHub(token: string, store: () => ChatStoreState): () => void {
  if (env.chatMock) return listenMockReplies(message => store().receive(message));

  const client = createRealtimeClient({
    hubUrl: env.chatHubUrl,
    tokenProvider: { getAccessToken: () => token },
  });

  const unsubscribe = [
    client.subscribe<ChatMessage>("message.received", (message) => store().receive(message)),
    client.subscribe<ChatMessage>("message.changed", (message) => store().applyChange(message)),
    client.on("reconnected", () => {
      const state = store();
      for (const id of Object.keys(state.timelines)) void state.resync(id);
    }),
  ];
  void client.connect().catch(() => undefined);

  return () => {
    for (const off of unsubscribe) off();
    void client.dispose();
  };
}
