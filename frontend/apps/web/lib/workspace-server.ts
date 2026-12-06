import { cookies } from "next/headers";
import type { WorkspaceDto } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

/** Server-side `getWorkspace`: forwards the visitor's cookies to Django. */
export async function fetchWorkspace(): Promise<WorkspaceDto> {
  const cookieHeader = (await cookies()).toString();
  const res = await fetch(`${API_BASE}/api/workspace/`, {
    headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Workspace fetch failed (${res.status})`);
  }
  return (await res.json()) as WorkspaceDto;
}
