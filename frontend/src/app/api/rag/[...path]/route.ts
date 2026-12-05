// Proxies browser requests to the Python agentic-RAG backend so the browser
// never needs to know its address and no API key leaves the server.

export const runtime = "nodejs";
export const maxDuration = 120;

const RAG_API_URL = (process.env.RAG_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

const ALLOWED: Array<{ method: string; pattern: RegExp }> = [
  { method: "GET", pattern: /^health$/ },
  { method: "GET", pattern: /^documents$/ },
  { method: "POST", pattern: /^documents$/ },
  { method: "DELETE", pattern: /^documents\/[^/]+$/ },
  { method: "POST", pattern: /^ask$/ },
  { method: "POST", pattern: /^quiz$/ },
  { method: "POST", pattern: /^quiz\/grade$/ },
  { method: "POST", pattern: /^board\/lesson$/ },
  { method: "POST", pattern: /^studio\/generate$/ },
];

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: RouteContext) {
  const { path } = await context.params;
  const joined = path.map(encodeURIComponent).join("/");
  const decoded = path.join("/");
  if (!ALLOWED.some((rule) => rule.method === request.method && rule.pattern.test(decoded))) {
    return Response.json({ error: "Unknown course API route." }, { status: 404 });
  }

  const headers = new Headers();
  // Shared secret so the hosted backend only accepts calls from this frontend.
  if (process.env.RAG_API_TOKEN) headers.set("x-rag-token", process.env.RAG_API_TOKEN);
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  try {
    const upstream = await fetch(`${RAG_API_URL}/${joined}`, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "DELETE" ? undefined : await request.arrayBuffer(),
      cache: "no-store",
      signal: AbortSignal.timeout(115_000),
    });
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") ?? "application/json",
        "cache-control": "no-store",
      },
    });
  } catch {
    return Response.json(
      { error: `The course knowledge service is not reachable at ${RAG_API_URL}. Start the backend first.` },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;
