"use client";

import {
  chatStoreInitializer,
  flattenMessages,
  type ChatReactionType,
} from "@novacore-ecosystem/frontend-foundation/chat";
import { createTheme } from "@mui/material/styles";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { create } from "zustand";
import type { ChatStoreState } from "@novacore-ecosystem/frontend-foundation/chat";

import { createGuestChatGateway, fetchEmbedChatSettings, isChatOpen, startGuestChat } from "./embed-chat.api";
import { connectGuestHub } from "./embed-chat.hub";
import { readGuestSession, writeGuestSession } from "./embed-chat.session";
import {
  DEFAULT_EMBED_CHAT_SETTINGS,
  type EmbedChatSettings,
  type GuestChatSession,
} from "./embed-chat.types";

const SOURCE = "nova-embed";
const VERSION = 1;

/** Origins that may receive messages from the frame; the server also limits who can embed it */
function allowedParent(origin: string | null): string | null {
  const allowed = (process.env.NEXT_PUBLIC_EMBED_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  const isAllowed = !!origin && (allowed.includes("*") || allowed.includes(origin));

  return isAllowed ? origin : null;
}

export function useEmbedChat() {
  const params = useSearchParams();
  const code = params.get("template");
  const parent = allowedParent(params.get("parentOrigin"));

  const [settings, setSettings] = useState<EmbedChatSettings>(DEFAULT_EMBED_CHAT_SETTINGS);
  const [session, setSession] = useState<GuestChatSession | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const post = useCallback(
    (type: string, payload: unknown) => {
      if (!parent) return;

      window.parent.postMessage(JSON.stringify({ source: SOURCE, version: VERSION, type, payload }), parent);
    },
    [parent],
  );

  // Template and stored session
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const loaded = await fetchEmbedChatSettings(code);
      const stored = readGuestSession();
      const open = stored && (await isChatOpen(stored)) ? stored : null;
      if (stored && !open) writeGuestSession(null);
      if (cancelled) return;

      setSettings(loaded);
      setSession(open);
      setIsReady(true);
      post("ready", null);
    })();

    return () => {
      cancelled = true;
    };
  }, [code, post]);

  const store = useMemo(() => {
    if (!session) return null;

    return create<ChatStoreState>(
      chatStoreInitializer({
        gateway: createGuestChatGateway(session.accessToken),
        selfParticipantId: () => session.contactId,
      }),
    );
  }, [session]);

  // Open the conversation and keep it live
  useEffect(() => {
    if (!store || !session) return;

    void store.getState().open(session.conversationId);

    return connectGuestHub(session.accessToken, () => store.getState());
  }, [store, session]);

  const timeline = store?.((s) => session ? s.timelines[session.conversationId] : undefined);
  const messages = useMemo(() => (timeline ? flattenMessages(timeline) : []), [timeline]);
  const pending = timeline?.pending ?? [];
  const latest = timeline?.latestSequence ?? 0;
  const hasOlder = timeline?.hasOlder ?? false;

  // New messages scroll the list down and tell the host page
  useEffect(() => {
    const element = listRef.current;
    if (element) element.scrollTop = element.scrollHeight;
    if (latest > 0) post("chat:message", { sequence: latest });
  }, [latest, pending.length, post]);

  const theme = useMemo(
    () =>
      createTheme({
        palette: { primary: { main: settings.primary } },
        shape: { borderRadius: settings.radius },
        typography: { fontSize: settings.fontSize },
      }),
    [settings],
  );

  const onStart = async () => {
    if (!name.trim()) {
      setError("name");
      return;
    }

    setError(null);
    setIsStarting(true);
    try {
      const started = await startGuestChat({ displayName: name, phone });
      writeGuestSession(started);
      setSession(started);
    } catch {
      setError("start");
    } finally {
      setIsStarting(false);
    }
  };

  const onSend = async () => {
    const text = draft.trim();
    if (!text || !store || !session) return;

    setDraft("");
    await store.getState().send(session.conversationId, text);
  };

  const onRetry = (clientMessageId: string) => {
    if (store && session) void store.getState().resend(session.conversationId, clientMessageId);
  };

  const onReact = (messageId: string, type: ChatReactionType | null) => {
    if (store && session) void store.getState().react(session.conversationId, messageId, type);
  };

  const onRecall = (messageId: string) => {
    if (store && session) void store.getState().recall(session.conversationId, messageId);
  };

  const onLoadOlder = () => {
    if (store && session) void store.getState().loadOlder(session.conversationId);
  };

  return {
    theme,
    settings,
    isReady,
    hasSession: !!session,
    selfId: session?.contactId ?? null,
    name,
    setName,
    phone,
    setPhone,
    draft,
    setDraft,
    error,
    isStarting,
    messages,
    pending,
    hasOlder,
    listRef,
    onStart,
    onSend,
    onRetry,
    onReact,
    onRecall,
    onLoadOlder,
  };
}
