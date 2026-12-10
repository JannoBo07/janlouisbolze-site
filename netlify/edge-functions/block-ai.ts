// KI-Crawler und Scraper bekommen 403 – sie sollen die Seiten weder lesen noch kopieren
const AI = /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-Web|Claude-User|Claude-SearchBot|anthropic-ai|CCBot|PerplexityBot|Perplexity-User|Bytespider|Amazonbot|Meta-ExternalAgent|Meta-ExternalFetcher|FacebookBot|Diffbot|cohere-ai|YouBot|Omgili|ImagesiftBot|Timpibot|Applebot-Extended|img2dataset|Scrapy|AI2Bot|FirecrawlAgent|Crawl4AI|HTTrack|Wget|SiteSucker|WebCopier|Offline Explorer/i;
export default async (req: Request, ctx: { next: () => Promise<Response> }) => {
  if (AI.test(req.headers.get('user-agent') ?? '')) return new Response('Forbidden', { status: 403 });
  return ctx.next();
};
export const config = { path: '/*', excludedPath: ['/robots.txt', '/assets/fonts/*'] };
