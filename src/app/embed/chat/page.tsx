import { Suspense } from "react";

import { EmbedChat } from "@/features/embed-chat";

export default function EmbedChatPage() {
  return (
    <Suspense fallback={null}>
      <EmbedChat />
    </Suspense>
  );
}
