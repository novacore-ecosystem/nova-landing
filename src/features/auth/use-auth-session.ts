"use client";

import { endpoint, HttpError, HttpMethods, resolveLocale, translateError, type CurrentUser, type LoginRequest } from "@novacore-ecosystem/frontend-foundation";
import { useSyncExternalStore } from "react";

import { createTranslatorFor } from "@/i18n/error-translator";
import { httpClient } from "@/shared/lib/api/client";
import type { InitialAuthState } from "./initial-auth-state";

const SessionEndpoints = {
  login: endpoint<LoginRequest>({ method: HttpMethods.Post, path: "/session/login" }),
  me: endpoint<void, CurrentUser>({ method: HttpMethods.Get, path: "/session/me" }),
} as const;

export interface AuthSessionState {
  status: "unknown" | "authenticated" | "unauthenticated";
  session: { user: CurrentUser } | null;
  loading: boolean;
  error: string | null;
}

type Listener = (state: AuthSessionState) => void;

const SERVER_STATE: AuthSessionState = { status: "unknown", session: null, loading: false, error: null };

class AuthSessionController {
  private state: AuthSessionState = SERVER_STATE;
  private readonly listeners = new Set<Listener>();

  readonly getState = (): AuthSessionState => this.state;

  readonly subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private setState(patch: Partial<AuthSessionState>): void {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener(this.state);
  }

  private fail(error: unknown): void {
    const translatable = error instanceof HttpError
      ? { messageCode: error.code, message: error.message }
      : { message: error instanceof Error ? error.message : String(error) };
    const translator = createTranslatorFor(resolveLocale(document.documentElement.lang));
    this.setState({ error: translateError(translatable, translator) });
  }

  private async loadSession(): Promise<{ user: CurrentUser }> {
    const user = await httpClient.execute(SessionEndpoints.me);
    const session = { user };
    this.setState({ status: "authenticated", session });
    return session;
  }

  clearError(): void {
    this.setState({ error: null });
  }

  async login(request: LoginRequest): Promise<{ user: CurrentUser } | null> {
    this.setState({ loading: true, error: null });
    try {
      await httpClient.execute(SessionEndpoints.login, request);
      return await this.loadSession();
    } catch (error) {
      this.fail(error);
      return null;
    } finally {
      this.setState({ loading: false });
    }
  }

  async logout(): Promise<boolean> {
    this.setState({ loading: true, error: null });
    try {
      await fetch("/api/session/logout", { method: "POST" });
      this.setState({ status: "unauthenticated", session: null });
      return true;
    } catch (error) {
      this.fail(error);
      return false;
    } finally {
      this.setState({ loading: false });
    }
  }

  async restore(hint: InitialAuthState): Promise<void> {
    if (!hint.hasSession) {
      this.setState({ status: "unauthenticated" });
      return;
    }
    try {
      await this.loadSession();
    } catch {
      this.setState({ status: "unauthenticated", session: null });
    }
  }
}

export const authSession = new AuthSessionController();

export function useAuthSession(): AuthSessionState {
  return useSyncExternalStore(authSession.subscribe, authSession.getState, () => SERVER_STATE);
}
