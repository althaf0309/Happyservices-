// The old blog had no posts worth keeping: tell crawlers it's gone for good.
export function GET() {
  return new Response('This page has been removed.', { status: 410, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
