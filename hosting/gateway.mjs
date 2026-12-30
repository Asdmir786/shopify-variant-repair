// Keep the storefront and its session on the same domain. Only pass known routes.
const allowed =
  /^(home|cart|cart\/add|checkout|edition|collections\/all|products\/[a-z0-9-]+|orders(?:\/MV-[0-9A-F]{8})?)$/;
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const route = req.query.route;
  if (typeof route !== "string" || route.length > 100 || !allowed.test(route))
    return res.status(404).end();
  const post = req.method === "POST";
  if (!["GET", "HEAD", "POST"].includes(req.method))
    return res.status(405).end();
  const dest = new URL(process.env.ORIGIN_URL);
  for (const key of ["variant"]) {
    const value = req.query[key];
    if (typeof value === "string" && value.length <= 100)
      dest.searchParams.set(key, value);
  }
  const headers = {
    "x-studio-key": process.env.ORIGIN_KEY,
    "x-studio-route": route === "home" ? "/" : "/" + route,
    cookie: (req.headers.cookie || "")
      .split(/;\s*/)
      .filter((c) => /^mehrveil=[A-Za-z0-9,-]+$/.test(c))
      .join("; "),
  };
  let body;
  if (post) {
    const type = "application/x-www-form-urlencoded";
    if (
      req.headers.origin !== "https://" + req.headers.host ||
      req.headers["content-type"]?.split(";")[0] !== type
    )
      return res.status(403).end();
    headers["content-type"] = type;
    const fields = new URLSearchParams();
    for (const [key, v] of Object.entries(req.body || {})) {
      for (const item of Array.isArray(v) ? v : [v])
        fields.append(key, String(item));
    }
    body = fields.toString();
    headers.origin = "http://127.0.0.1:4748";
    if (!body || Buffer.byteLength(body) > 16384) return res.status(413).end();
  }
  try {
    const response = await fetch(dest, {
      method: post ? "POST" : "GET",
      headers,
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(18000),
    });
    const cookies = response.headers
      .getSetCookie()
      .filter((c) => c.startsWith("mehrveil="))
      .map((c) => (/;\s*secure\b/i.test(c) ? c : c + "; Secure"));
    if (cookies.length) res.setHeader("Set-Cookie", cookies);
    for (const key of [
      "content-type",
      "x-commerce-engine",
      "content-security-policy",
    ]) {
      const v = response.headers.get(key);
      if (v) res.setHeader(key, v);
    }
    const location = response.headers.get("location");
    if (location && /^\/(?![\/\\])/.test(location))
      res.setHeader("Location", location);
    res.status(response.status).end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.status(502).end("The service is temporarily unavailable.");
  }
}
