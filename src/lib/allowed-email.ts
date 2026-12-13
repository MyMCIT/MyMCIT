export const ALLOWED_EMAIL_DOMAINS = [
  "engineering.upenn.edu",
  "seas.upenn.edu",
] as const;

export function isAllowedEmail(email: string | null | undefined): boolean {
  const normalized = email?.trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return ALLOWED_EMAIL_DOMAINS.some((domain) =>
    normalized.endsWith(`@${domain}`),
  );
}
