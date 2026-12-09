export function cdnCacheControl(seconds: number) {
  return `public, durable, max-age=${seconds}, stale-while-revalidate=${seconds}`;
}

export function cdnCacheHeaders(loaderData: unknown, seconds: number) {
  if (loaderData === undefined) {
    return undefined;
  }

  return { "Netlify-CDN-Cache-Control": cdnCacheControl(seconds) };
}
