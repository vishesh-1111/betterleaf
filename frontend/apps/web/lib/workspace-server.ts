import { headers } from "next/headers";
import type { WorkspaceDto } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

/** Server-side `getWorkspace`: forwards the visitor's raw cookies to Django. */
export async function fetchWorkspace(): Promise<WorkspaceDto> {
  // Raw header, not `cookies().toString()`: that re-encodes values (":" -> "%3A"),
  // which breaks the signed `bl_session` token.
  const rawCookieHeader = (await headers()).get("cookie") ?? "";
  const res = await fetch(`${API_BASE}/api/workspace/`, {
    headers: { Cookie: rawCookieHeader },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Workspace fetch failed (${res.status})`);
  }
  return (await res.json()) as WorkspaceDto;
}
