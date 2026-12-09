export function cdnCacheHeaders(loaderData: unknown, seconds: number) {
  if (loaderData === undefined) {
    return undefined;
  }

  return {
    "Netlify-CDN-Cache-Control": `public, durable, max-age=${seconds}, stale-while-revalidate=${seconds}`,
  };
}
