"use client";

import { AssistantRuntimeProvider } from "@assistant-ui/react";
import {
  AssistantChatTransport,
  useChatRuntime,
} from "@assistant-ui/react-ai-sdk";
import { ThemeProvider } from "next-themes";
import posthog from "posthog-js";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { getAuthenticationStatus } from "@/lib/api";
import { useDocumentStore } from "@/stores/document-store";

export function RootProvider({ children }: { children: ReactNode }) {
  const runtime = useChatRuntime({
    transport: new AssistantChatTransport({
      api:
        process.env.NEXT_PUBLIC_CHAT_API_URL ??
        `${process.env.NEXT_PUBLIC_API_URL}/api/chat/`,
      credentials: "include",
      headers: () => {
        const match = document.cookie
          .split("; ")
          .find((c) => c.startsWith("csrftoken="));
        return { "X-CSRFToken": match?.slice("csrftoken=".length) ?? "" };
      },
      prepareSendMessagesRequest: async (opts) => {
        const state = useDocumentStore.getState();
        const activeFile = state.files.find((f) => f.id === state.activeFileId);
        return {
          ...opts,
          body: {
            ...opts.body,
            messages: opts.messages,
            resume_id: activeFile?.resumeId ?? undefined,
          },
        };
      },
    }),
  });

  useKeyboardShortcuts();

  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
      !process.env.NEXT_PUBLIC_POSTHOG_HOST
    ) {
      return;
    }

    let cancelled = false;
    void getAuthenticationStatus()
      .then((status) => {
        if (cancelled) return;

        const previousUserId = posthog.get_property("$user_id");
        if (!status?.authenticated || !status.user_id) {
          // Do not reset an initially anonymous visitor. Reset only after an
          // identified session ends so a later user starts with a clean id.
          if (typeof previousUserId === "string") posthog.reset();
          return;
        }

        // An account can change through Django's redirect-based OAuth flow.
        // Reset before identifying the new account rather than merging people.
        if (
          typeof previousUserId === "string" &&
          previousUserId !== status.user_id
        ) {
          posthog.reset();
        }

        posthog.identify(status.user_id, {
          ...(status.email ? { email: status.email } : {}),
          ...(status.name ? { name: status.name } : {}),
        });
      })
      .catch(() => {
        // Authentication analytics must not interfere with the app itself.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <AssistantRuntimeProvider runtime={runtime}>
        {children}
        <Toaster />
      </AssistantRuntimeProvider>
    </ThemeProvider>
  );
}
