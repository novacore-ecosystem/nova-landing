"use client";

import * as React from "react";

import { useTranslation } from "@/i18n";
import { useChat } from "@/features/chat/use-chat";
import { useAuthSession } from "@/features/auth/use-auth-session";

export function useChatWidget() {
  const { t } = useTranslation();
  const chat = useChat();
  const { status: sessionStatus, session } = useAuthSession();
  const isAuthenticated = sessionStatus === "authenticated";

  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [chat.messages.length, chat.view]);

  async function handleStartConversation() {
    // Authenticated visitors are already identified by their session — no need to ask again
    // (the guest form's name/phone requirement doesn't apply, see `SignalRChatTransport`).
    if (!isAuthenticated && (!name.trim() || !phone.trim())) {
      setFormError(t("chat.form.nameAndPhoneRequired"));
      return;
    }
    setFormError(null);
    await chat.startConversation({
      displayName: isAuthenticated ? (session?.user.displayName ?? "") : name,
      phone,
      email,
      reason,
    });
  }

  async function handleSendMessage() {
    const content = draft;
    setDraft("");
    await chat.sendMessage(content);
  }

  const panelOpen =
    chat.view === "intro" || (chat.view === "conversation" && chat.session);

  return {
    t,
    chat,
    isAuthenticated,
    name,
    setName,
    phone,
    setPhone,
    email,
    setEmail,
    reason,
    setReason,
    draft,
    setDraft,
    formError,
    listRef,
    handleStartConversation,
    handleSendMessage,
    panelOpen,
  };
}
