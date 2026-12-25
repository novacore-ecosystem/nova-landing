import type { ChatSession, ConversationLifecycleStatus, StartConversationInput } from "../types";
import type { ChatTransport } from "./chat-transport";

const REPLY_DELAY_MS = 1200;

const REPLIES = [
  "Hi, thanks for reaching out. How can we help?",
  "Got it, let me check that for you.",
  "Could you share your order number?",
  "Thank you, an agent will follow up shortly.",
];

/**
 * In-memory transport for reviewing the widget without a backend: starting always works and
 * every visitor message is answered by a canned agent reply after a short delay
 */
export class MockChatTransport implements ChatTransport {
  private readonly handlers = new Set<(content: string) => void>();
  private sent = 0;

  async startConversation(input: StartConversationInput): Promise<ChatSession> {
    void input;
    this.sent = 0;

    return { conversationId: `mock-${Date.now()}`, accessToken: "mock-token" };
  }

  async sendMessage(session: ChatSession, content: string): Promise<void> {
    void session;
    void content;
    const reply = REPLIES[this.sent % REPLIES.length]!;
    this.sent += 1;
    setTimeout(() => this.handlers.forEach(handle => handle(reply)), REPLY_DELAY_MS);
  }

  async getStatus(session: ChatSession): Promise<ConversationLifecycleStatus> {
    void session;

    return "open";
  }

  onMessageReceived(handler: (content: string) => void): () => void {
    this.handlers.add(handler);

    return () => this.handlers.delete(handler);
  }
}
