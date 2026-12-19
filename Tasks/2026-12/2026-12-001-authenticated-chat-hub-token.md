# 2026-12-001 Hub token for signed-in visitors
- Status: open
- Created: 2026-12-19
- Done: -
- Commit: -

## Goal
The signed-in visitor's chat socket authenticates with a token, not the cookie.

## Where
features/chat/transport/signalr-chat-transport.ts.

## Reuse check
-

## Notes
The chat service accepts only a bearer header or ?access_token=.
