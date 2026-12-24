import type { GuestChatSession } from "./embed-chat.types";

const KEY = "nova-embed:chat-session";

/** The guest session survives reloads of the host page; an expired one is dropped */
export function readGuestSession(): GuestChatSession | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as GuestChatSession | null;
    const isLive = saved && new Date(saved.expiresAt).getTime() > Date.now();

    return isLive ? saved : null;
  } catch {
    return null;
  }
}

export function writeGuestSession(session: GuestChatSession | null) {
  try {
    if (session) localStorage.setItem(KEY, JSON.stringify(session));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the session then lasts until the frame reloads
  }
}
