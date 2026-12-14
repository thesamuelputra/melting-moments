// Visitor IP for the rate limiters (form posts and admin login).
// Cloudflare sets cf-connecting-ip on every request that reaches the Worker
// and replaces any value the client sent, so it is the one to trust. The
// forwarded headers only matter for local runs and other hosts.
export function clientIp(headers: { get(name: string): string | null }): string {
  return headers.get('cf-connecting-ip')
    || headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || headers.get('x-real-ip')
    || 'unknown';
}
