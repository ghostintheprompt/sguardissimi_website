import { handleCanary } from './canary.js';

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https://photos.sguardissimi.com",
  "media-src 'self' https://video.sguardissimi.com",
  "connect-src 'self' https://static.cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join('; ');

function withSecurityHeaders(response) {
  const secured = new Response(response.body, response);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    secured.headers.set(name, value);
  }

  if (response.headers.get('Content-Type')?.includes('text/html')) {
    secured.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    if (response.ok) {
      secured.headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY);
      secured.headers.set('Content-Security-Policy-Report-Only', "require-trusted-types-for 'script'");
    }
  }

  return secured;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const accept = request.headers.get('Accept') || '';

    // Canary honeypot: handles only /media/<token>.jpg and the secret log
    // endpoint; returns null for everything else so the site is untouched.
    const canary = await handleCanary(request, env, ctx, url);
    if (canary) return withSecurityHeaders(canary);

    // Handle Markdown for Agents
    if (accept.includes('text/markdown')) {
      // Check if it's an article page
      const articleMatch = url.pathname.match(/^\/articles\/([^\/]+)\/?$/);
      if (articleMatch) {
        const slug = articleMatch[1];
        // The build system copies original markdown to /articles-md/
        const mdPath = `/articles-md/${slug}.md`;
        const mdResponse = await env.ASSETS.fetch(new URL(mdPath, url.origin));
        
        if (mdResponse.ok) {
          const response = new Response(mdResponse.body, mdResponse);
          response.headers.set('Content-Type', 'text/markdown; charset=utf-8');
          // Add Link header to the markdown response as well
          response.headers.set('Link', '</.well-known/api-catalog>; rel="api-catalog"');
          return withSecurityHeaders(response);
        }
      }
    }

    // Default: serve from assets
    const response = await env.ASSETS.fetch(request);
    
    const isHtml = response.headers.get('Content-Type')?.includes('text/html');
    const newResponse = withSecurityHeaders(response);

    // Add Link headers for discovery (RFC 8288)
    if (response.ok && isHtml) {
      newResponse.headers.set('Link', [
        '</.well-known/api-catalog>; rel="api-catalog"',
        '</.well-known/agent-skills/index.json>; rel="agent-skills"',
        '</.well-known/mcp/server-card.json>; rel="mcp-server-card"',
        '</docs/CONTENT_GUIDE.md>; rel="service-doc"',
      ].join(', '));
    }

    return newResponse;
  }
};
