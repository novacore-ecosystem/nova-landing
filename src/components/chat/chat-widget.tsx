"use client";

import {
  Avatar,
  Box,
  Button,
  IconButton,
  Text,
  TextField,
} from "@novacore-ecosystem/frontend-next-mui";
import MuiBox from "@mui/material/Box";
import { MessageCircle, Send, X } from "lucide-react";

import { Surface } from "@/components/landing/visual/surface";
import { useChatWidget } from "./useChatWidget";

export function ChatWidget() {
  const {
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
  } = useChatWidget();

  if (chat.isRecovering) return null;

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 20,
        right: 20,
        zIndex: 1400,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 1.5,
        maxWidth: "calc(100vw - 40px)",
      }}
    >
      {panelOpen ? (
        <Surface
          variant="solid"
          sx={{
            width: 340,
            maxWidth: "100%",
            overflow: "hidden",
            borderRadius: 4,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              px: 2,
              py: 1.5,
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Avatar size="sm" fallback="N" alt={t("hero.media.chatName")} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Text weight="semibold" size="bodySmall">
                {t("chat.intro.title")}
              </Text>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <MuiBox
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "success.main",
                  }}
                />
                <Text size="bodySmall" color="muted">
                  {t("hero.media.chatStatus")}
                </Text>
              </Box>
            </Box>
            <IconButton
              size="sm"
              onClick={chat.close}
              aria-label={t("chat.launcher.close")}
            >
              <X size={16} />
            </IconButton>
          </Box>

          {chat.view === "intro" ? (
            <Box
              sx={{
                p: 2.5,
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
              }}
            >
              <Text size="bodySmall" color="muted">
                {t("chat.intro.description")}
              </Text>
              {isAuthenticated ? null : (
                <>
                  <TextField
                    placeholder={t("chat.form.namePlaceholder")}
                    value={name}
                    onChange={setName}
                  />
                  <TextField
                    placeholder={t("chat.form.phonePlaceholder")}
                    value={phone}
                    onChange={setPhone}
                    type="tel"
                  />
                  <TextField
                    placeholder={t("chat.form.emailPlaceholder")}
                    value={email}
                    onChange={setEmail}
                    type="email"
                  />
                </>
              )}
              <TextField
                placeholder={t("chat.form.reasonPlaceholder")}
                value={reason}
                onChange={setReason}
              />
              {formError ? (
                <Text size="bodySmall" color="error">
                  {formError}
                </Text>
              ) : null}
              <Button
                onClick={handleStartConversation}
                loading={chat.isSending}
              >
                {t("chat.form.submit")}
              </Button>
            </Box>
          ) : (
            <>
              <MuiBox
                ref={listRef}
                sx={{
                  height: 260,
                  overflowY: "auto",
                  px: 2,
                  py: 1.5,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                {chat.messages.map((message) => {
                  const mine = message.author === "visitor";
                  return (
                    <MuiBox
                      key={message.id}
                      sx={{
                        alignSelf: mine ? "flex-end" : "flex-start",
                        maxWidth: "82%",
                        px: 1.5,
                        py: 1,
                        borderRadius: 3,
                        borderBottomRightRadius: mine ? 4 : undefined,
                        borderBottomLeftRadius: mine ? undefined : 4,
                        bgcolor: mine ? "primary.main" : "action.hover",
                        color: mine ? "primary.contrastText" : "text.primary",
                        overflowWrap: "anywhere",
                      }}
                    >
                      <Text size="bodySmall" sx={{ color: "inherit" }}>
                        {message.content}
                      </Text>
                    </MuiBox>
                  );
                })}
              </MuiBox>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  p: 1.5,
                  borderTop: "1px solid",
                  borderColor: "divider",
                }}
              >
                <TextField
                  placeholder={t("chat.conversation.messagePlaceholder")}
                  value={draft}
                  onChange={setDraft}
                  disabled={chat.isSending}
                />
                <IconButton
                  size="sm"
                  onClick={handleSendMessage}
                  disabled={chat.isSending || !draft.trim()}
                  aria-label={t("chat.conversation.send")}
                >
                  <Send size={16} />
                </IconButton>
              </Box>
            </>
          )}
        </Surface>
      ) : null}

      {chat.error ? (
        <Text
          size="bodySmall"
          color="error"
          align="right"
          sx={{ maxWidth: 280 }}
        >
          {chat.error === "startFailed"
            ? t("chat.errors.startFailed")
            : t("chat.errors.sendFailed")}
        </Text>
      ) : null}

      <IconButton
        onClick={chat.view === "closed" ? chat.open : chat.close}
        aria-label={
          chat.view === "closed"
            ? t("chat.launcher.open")
            : t("chat.launcher.close")
        }
        sx={{
          width: 56,
          height: 56,
          bgcolor: "primary.main",
          color: "primary.contrastText",
          boxShadow: 6,
          "&:hover": { bgcolor: "primary.dark" },
        }}
      >
        {chat.view === "closed" ? <MessageCircle size={22} /> : <X size={22} />}
      </IconButton>
    </Box>
  );
}
