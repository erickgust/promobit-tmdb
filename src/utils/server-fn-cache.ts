import "@tanstack/react-start/server-only";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { cdnCacheControl } from "@/utils/cdn-cache";

export function cacheServerFnResponse(seconds: number) {
  if (getRequestHeader("x-tsr-serverfn") === "true") {
    setResponseHeader("Netlify-CDN-Cache-Control", cdnCacheControl(seconds));
  }
}
