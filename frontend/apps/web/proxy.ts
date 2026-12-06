import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

/** Backend wait budget; past this we fail open rather than stall the page. */
const STATUS_TIMEOUT_MS = 800;

/**
 * Cookies that can make a visitor authenticated or give them a workspace:
 * Django's session (`__Secure-` prefixed in production) and the anonymous
 * workspace token. Without any of them the answer is always "brand-new guest".
 */
const CREDENTIAL_COOKIES = ["sessionid", "__Secure-sessionid", "bl_session"];

interface UserStatus {
  authenticated: boolean;
  has_workspace: boolean;
}

/**
 * Resolve the routing gate from the backend's single source of truth.
 *
 * Django decides "has a workspace" via `get_workspace` (signed-in user's
 * workspace, or the `bl_session` anonymous-workspace cookie). Both the Django
 * session cookie and `bl_session` are httpOnly, so this cannot be recomputed
 * client-side; we forward the incoming cookies to the existing `/api/user-status/`
 * endpoint instead of duplicating workspace resolution in the edge runtime.
 */
async function getUserStatus(cookieHeader: string | null): Promise<UserStatus | null> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/user-status/`, {
      headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(STATUS_TIMEOUT_MS),
    });
  } catch {
    return null;
  }

  if (!res.ok) return null;
  return (await res.json()) as UserStatus;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname !== "/" && pathname !== "/workspace") {
    return NextResponse.next();
  }

  if (!CREDENTIAL_COOKIES.some((name) => request.cookies.has(name))) {
    return pathname === "/workspace"
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();
  }

  const cookieHeader = request.headers.get("cookie");
  const status = await getUserStatus(cookieHeader);
  if (!status) return NextResponse.next();

  const canEnter = status.authenticated || status.has_workspace;

  if (pathname === "/" && canEnter) {
    const target = new URL("/workspace", request.url);
    const mergeUser = request.nextUrl.searchParams.get("merge_user");
    if (mergeUser) target.searchParams.set("merge_user", mergeUser);
    return NextResponse.redirect(target);
  }

  if (pathname === "/workspace" && !canEnter) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/workspace"],
};
