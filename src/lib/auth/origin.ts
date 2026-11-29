export const trustedOrigins = [process.env.BETTER_AUTH_URL, ...(process.env.AUTH_TRUSTED_ORIGINS ?? "").split(",")]
  .filter((origin): origin is string => Boolean(origin?.trim()))
  .map((origin) => new URL(origin.trim()).origin);

export function isTrustedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && trustedOrigins.includes(origin);
}
