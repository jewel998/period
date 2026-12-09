/** The link she hands over. The token sits after the `#`, which a browser never sends to any server. */
export function inviteLink(origin: string, basePath: string, token: string): string {
  const base = basePath.endsWith("/") ? basePath : `${basePath}/`;
  return `${origin}${base}join#${token}`;
}

/** The token in a link's fragment, or `null` when it is not one. */
export function tokenFromHash(hash: string): string | null {
  const token = hash.startsWith("#") ? hash.slice(1) : hash;
  return /^[0-9a-f]{32}$/.test(token) ? token : null;
}
