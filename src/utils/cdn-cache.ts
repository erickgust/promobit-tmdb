export function cdnCacheHeaders(seconds: number) {
  return {
    "Netlify-CDN-Cache-Control": `public, durable, max-age=${seconds}, stale-while-revalidate=${seconds}`,
  };
}
