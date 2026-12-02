/**
 * Same-site path for redirects, or "/" when the value could lead to another site.
 *
 * A plain `startsWith("/") && !startsWith("//")` check is not enough: browsers treat "\" like "/",
 * so "/\evil.com" becomes "//evil.com" (another site). The value is resolved against a dummy
 * origin and kept only if it stays on that origin; control characters are rejected too.
 */
export function safePath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || /[\\\u0000-\u001f]/.test(value)) return "/";
  try {
    const base = "https://same-site.invalid";
    const url = new URL(value, base);
    return url.origin === base ? `${url.pathname}${url.search}${url.hash}` : "/";
  } catch {
    return "/";
  }
}
