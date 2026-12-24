"use client";

import type { ChatMessage, ChatReactionType } from "@novacore-ecosystem/frontend-foundation/chat";
import { useState } from "react";

import type { EmbedMessageProps } from "./EmbedMessage";

export const REACTIONS: { type: ChatReactionType; emoji: string }[] = [
  { type: "Like", emoji: "👍" },
  { type: "Love", emoji: "❤️" },
  { type: "Care", emoji: "🤗" },
  { type: "Haha", emoji: "😂" },
  { type: "Wow", emoji: "😮" },
  { type: "Sad", emoji: "😢" },
  { type: "Angry", emoji: "😡" },
];

export function useEmbedMessage({ message, selfId, onReact }: EmbedMessageProps) {
  const [isPickerOpen, setPickerOpen] = useState(false);

  const isOwn = message.senderId === selfId;
  const isRecalled = message.status === "Recalled";
  const isSystem = message.type === "System";
  const mine = message.reactions.find((x) => x.participantId === selfId)?.type ?? null;
  const summary = summarize(message);

  const pick = (type: ChatReactionType) => {
    setPickerOpen(false);
    onReact(message.id, mine === type ? null : type);
  };

  return {
    isOwn,
    isRecalled,
    isSystem,
    mine,
    summary,
    isPickerOpen,
    togglePicker: () => setPickerOpen((open) => !open),
    pick,
  };
}

function summarize(message: ChatMessage) {
  const counts = new Map<ChatReactionType, number>();
  for (const reaction of message.reactions) counts.set(reaction.type, (counts.get(reaction.type) ?? 0) + 1);

  return REACTIONS.filter((x) => counts.has(x.type)).map((x) => ({ ...x, count: counts.get(x.type)! }));
}
