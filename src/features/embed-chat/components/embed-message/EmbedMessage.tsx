"use client";

import type { ChatMessage, ChatReactionType } from "@novacore-ecosystem/frontend-foundation/chat";
import MuiBox from "@mui/material/Box";

import { REACTIONS, useEmbedMessage } from "./useEmbedMessage";

export interface EmbedMessageProps {
  message: ChatMessage;
  selfId: string | null;
  onReact: (messageId: string, type: ChatReactionType | null) => void;
  onRecall: (messageId: string) => void;
}

export function EmbedMessage(props: EmbedMessageProps) {
  const { message, onRecall } = props;
  const { isOwn, isRecalled, isSystem, mine, summary, isPickerOpen, togglePicker, pick } = useEmbedMessage(props);

  if (isSystem)
    return (
      <MuiBox sx={{ textAlign: "center", fontSize: "0.75em", color: "text.secondary", my: 0.5 }}>
        {message.content}
      </MuiBox>
    );

  return (
    <MuiBox sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start", my: 0.5 }}>
      <MuiBox sx={{ maxWidth: "78%", position: "relative" }}>
        <MuiBox
          sx={{
            px: 1.5,
            py: 1,
            borderRadius: 2,
            bgcolor: isOwn ? "primary.main" : "action.hover",
            color: isOwn ? "primary.contrastText" : "text.primary",
            fontStyle: isRecalled ? "italic" : "normal",
            opacity: isRecalled ? 0.7 : 1,
            wordBreak: "break-word",
            whiteSpace: "pre-wrap",
          }}
        >
          {isRecalled ? "Message recalled" : message.content}
        </MuiBox>
        {summary.length > 0 ? (
          <MuiBox sx={{ display: "flex", gap: 0.5, mt: 0.25, justifyContent: isOwn ? "flex-end" : "flex-start" }}>
            {summary.map((x) => (
              <MuiBox
                key={x.type}
                sx={{ fontSize: "0.75em", px: 0.75, borderRadius: 4, bgcolor: "background.paper", boxShadow: 1 }}
              >
                {x.emoji} {x.count}
              </MuiBox>
            ))}
          </MuiBox>
        ) : null}
        {!isRecalled ? (
          <MuiBox sx={{ display: "flex", gap: 1, fontSize: "0.7em", color: "text.secondary", justifyContent: isOwn ? "flex-end" : "flex-start" }}>
            <MuiBox component="button" type="button" onClick={togglePicker} sx={linkStyle}>
              {mine ? REACTIONS.find((x) => x.type === mine)?.emoji : "☺"}
            </MuiBox>
            {isOwn ? (
              <MuiBox component="button" type="button" onClick={() => onRecall(message.id)} sx={linkStyle}>
                Recall
              </MuiBox>
            ) : null}
          </MuiBox>
        ) : null}
        {isPickerOpen ? (
          <MuiBox
            sx={{
              position: "absolute",
              bottom: "100%",
              [isOwn ? "right" : "left"]: 0,
              display: "flex",
              gap: 0.5,
              p: 0.5,
              borderRadius: 6,
              bgcolor: "background.paper",
              boxShadow: 3,
              zIndex: 1,
            }}
          >
            {REACTIONS.map((x) => (
              <MuiBox
                key={x.type}
                component="button"
                type="button"
                onClick={() => pick(x.type)}
                sx={{ ...linkStyle, fontSize: "1.2em", transition: "transform .12s", "&:hover": { transform: "scale(1.3)" } }}
              >
                {x.emoji}
              </MuiBox>
            ))}
          </MuiBox>
        ) : null}
      </MuiBox>
    </MuiBox>
  );
}

const linkStyle = {
  border: 0,
  background: "none",
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  font: "inherit",
};
