/** Prefix a public file when the static GitHub Pages build sets a base path. */
export function assetPath(path: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  if (!path.startsWith("/") || path.startsWith(`${base}/`)) return path;
  return `${base}${path}`;
}

/** Prefix in-app links when the static GitHub Pages build sets a base path. */
export function sitePath(path: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const queryAt = path.indexOf("?");
  const pathname = queryAt >= 0 ? path.slice(0, queryAt) : path;
  const search = queryAt >= 0 ? path.slice(queryAt) : "";
  const pages = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true";
  let next = pathname || "/";
  if (pages && next !== "/" && !next.endsWith("/")) next = `${next}/`;
  if (!base) return `${next}${search}`;
  if (next === "/") return `${base}/${search}`;
  return `${base}${next}${search}`;
}
