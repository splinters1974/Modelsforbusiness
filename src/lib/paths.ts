/**
 * Prefix a site path with the deployment base path.
 * On modelsforbusiness.co.uk the base is "/", on the GitHub Pages preview it is
 * "/Modelsforbusiness/". Use this for any link built in TypeScript/Preact code.
 * Links written in .astro and Markdown are prefixed after the build
 * (see the base-links integration in astro.config.mjs).
 */
export function withBase(path: string): string {
  const base = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
  if (!path.startsWith('/') || path.startsWith('//') || (base && path.startsWith(`${base}/`))) return path;
  return `${base}${path}`;
}
