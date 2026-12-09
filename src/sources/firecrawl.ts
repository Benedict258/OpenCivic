/** Returns the text of one public page. Tests use a fake. */
export interface Scraper {
  scrape(url: string, signal?: AbortSignal): Promise<string>;
}

/** Firecrawl v2 scrape (shape read from docs.firecrawl.dev; not yet run live). The key comes from the environment only. */
export function firecrawl(apiKey: string, fetchImpl: typeof fetch = fetch): Scraper {
  return {
    async scrape(url, signal) {
      const res = await fetchImpl("https://api.firecrawl.dev/v2/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ url, formats: ["markdown"] }),
        signal,
      });
      if (!res.ok) throw new Error(`Firecrawl request failed: HTTP ${res.status}`);
      const body = (await res.json()) as { success?: boolean; data?: { markdown?: string; metadata?: { statusCode?: number } } };
      const status = body.data?.metadata?.statusCode;
      if (!body.success || !body.data?.markdown || (status && status >= 400)) throw new Error(`Firecrawl could not read the page${status ? ` (HTTP ${status})` : ""}`);
      return body.data.markdown;
    },
  };
}

/** True when the url is https and its host is an allowlisted domain or a subdomain of one. */
export function allowed(url: string, domains: string[]): boolean {
  const parsed = URL.canParse(url) ? new URL(url) : null;
  return parsed?.protocol === "https:" && !parsed.username && domains.some((d) => parsed.hostname === d || parsed.hostname.endsWith(`.${d}`));
}

/** Whether robots.txt rules for all crawlers (User-agent: *) permit the path. Longest matching rule wins. */
export function robotsPermits(robots: string, path: string): boolean {
  let applies = false;
  let inAgents = false;
  let best = { length: -1, allow: true };
  for (const raw of robots.split("\n")) {
    const [key = "", ...rest] = raw.replace(/#.*/, "").split(":");
    const name = key.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (name === "user-agent") {
      applies = (inAgents && applies) || value === "*";
      inAgents = true;
      continue;
    }
    inAgents = false;
    if (!applies || !value || (name !== "allow" && name !== "disallow")) continue;
    const pattern = new RegExp("^" + value.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replaceAll("*", ".*"));
    if (pattern.test(path) && (value.length > best.length || (value.length === best.length && name === "allow"))) best = { length: value.length, allow: name === "allow" };
  }
  return best.allow;
}
