"use client";

import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MuiBox from "@mui/material/Box";
import { ThemeProvider } from "@mui/material/styles";
import { Send } from "lucide-react";

import { EmbedMessage } from "./components/embed-message";
import { useEmbedChat } from "./useEmbedChat";

/** The chat box that runs inside the iframe of a host page */
export function EmbedChat() {
  const chat = useEmbedChat();

  return (
    <ThemeProvider theme={chat.theme}>
      <MuiBox sx={{ height: "100dvh", display: "flex", flexDirection: "column", bgcolor: "background.paper", color: "text.primary" }}>
        <MuiBox sx={{ px: 2, py: 1.5, bgcolor: "primary.main", color: "primary.contrastText", fontWeight: 600 }}>
          {chat.settings.title}
        </MuiBox>

        {!chat.isReady ? null : !chat.hasSession ? (
          <MuiBox sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
            <MuiBox sx={{ color: "text.secondary", fontSize: "0.9em" }}>{chat.settings.welcome}</MuiBox>
            <TextField
              label="Your name"
              value={chat.name}
              error={chat.error === "name"}
              onChange={(event) => chat.setName(event.target.value)}
            />
            <TextField
              label="Phone (optional)"
              value={chat.phone}
              onChange={(event) => chat.setPhone(event.target.value)}
            />
            {chat.error === "start" ? (
              <MuiBox sx={{ color: "error.main", fontSize: "0.85em" }}>Could not start the chat, try again.</MuiBox>
            ) : null}
            <Button onClick={() => void chat.onStart()} disabled={chat.isStarting}>
              Start chat
            </Button>
          </MuiBox>
        ) : (
          <>
            <MuiBox ref={chat.listRef} sx={{ flex: 1, overflowY: "auto", px: 1.5, py: 1 }}>
              {chat.hasOlder ? (
                <MuiBox sx={{ textAlign: "center", mb: 1 }}>
                  <Button variant="text" size="small" onClick={chat.onLoadOlder}>
                    Load earlier messages
                  </Button>
                </MuiBox>
              ) : null}
              {chat.messages.map((message) => (
                <EmbedMessage
                  key={message.id}
                  message={message}
                  selfId={chat.selfId}
                  onReact={chat.onReact}
                  onRecall={chat.onRecall}
                />
              ))}
              {chat.pending.map((draft) => (
                <MuiBox key={draft.clientMessageId} sx={{ display: "flex", justifyContent: "flex-end", my: 0.5 }}>
                  <MuiBox
                    sx={{
                      maxWidth: "78%",
                      px: 1.5,
                      py: 1,
                      borderRadius: 2,
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      opacity: draft.state === "failed" ? 0.6 : 0.85,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                  >
                    {draft.content}
                    {draft.state === "failed" ? (
                      <MuiBox
                        component="button"
                        type="button"
                        onClick={() => chat.onRetry(draft.clientMessageId)}
                        sx={{ display: "block", border: 0, background: "none", color: "inherit", cursor: "pointer", textDecoration: "underline", p: 0 }}
                      >
                        Failed, tap to retry
                      </MuiBox>
                    ) : null}
                  </MuiBox>
                </MuiBox>
              ))}
            </MuiBox>
            <MuiBox sx={{ display: "flex", gap: 1, p: 1.5, borderTop: 1, borderColor: "divider" }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Write a message"
                value={chat.draft}
                onChange={(event) => chat.setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void chat.onSend();
                  }
                }}
              />
              <Button onClick={() => void chat.onSend()} disabled={!chat.draft.trim()} aria-label="Send">
                <Send size={18} />
              </Button>
            </MuiBox>
          </>
        )}
      </MuiBox>
    </ThemeProvider>
  );
}
