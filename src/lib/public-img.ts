import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";

// Returns the path only if the image file has been added to /public, so pages
// fall back to a styled placeholder until real photos are dropped in.
export function publicImg(path?: string) {
  if (!path) return undefined;
  return existsSync(join(process.cwd(), "public", path)) ? path : undefined;
}
