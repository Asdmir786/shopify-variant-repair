import { Database } from "bun:sqlite";
import { Liquid } from "liquidjs";
import { mkdirSync } from "node:fs";
import {
  products,
  lines,
  shipping,
  places,
  type Bag,
  type Edition,
} from "./store";
const liquid = new Liquid({
  root: ["snippets"],
  extname: ".liquid",
  strictFilters: true,
});
liquid.registerFilter("asset_url", (s: string) => "/assets/" + s);
liquid.registerFilter("image_url", (s: string) => "/assets/" + s);
liquid.registerFilter(
  "money",
  (value: number) => "Rs. " + (value / 100).toLocaleString("en-US"),
);
const routes = {
  root_url: "/",
  cart_url: "/cart",
  cart_add_url: "/cart/add",
  all_products_collection_url: "/collections/all",
};
const read = async (path: string) => Bun.file(path).text();
mkdirSync(".review", { recursive: true });
const db = new Database(".review/shop.sqlite", { create: true });
db.run(
  "CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,body TEXT NOT NULL)",
);
type State = {
  edition: Edition;
  bag: Bag;
  destination: string;
  orders: Receipt[];
};
type Receipt = {
  number: string;
  city: string;
  delivery: number;
  cart: ReturnType<typeof lines>;
};
function session(req: Request) {
  const id = req.headers
    .get("cookie")
    ?.match(/(?:^|; )mehrveil=([a-f0-9-]{36})/)?.[1];
  const existing =
    id &&
    (db.query("SELECT body FROM sessions WHERE id = ?").get(id) as {
      body: string;
    } | null);
  const key = existing ? id : crypto.randomUUID();
  const state: State = existing
    ? JSON.parse(existing.body)
    : { edition: "after", bag: [], destination: "Karachi", orders: [] };
  const save = () =>
    db
      .query("INSERT OR REPLACE INTO sessions VALUES(?,?)")
      .run(key!, JSON.stringify(state));
  if (!existing) save();
  const headers = {
    "cache-control": "private, no-store",
    "content-type": "text/html; charset=utf-8",
    "set-cookie":
      "mehrveil=" + key + "; Path=/; SameSite=Lax; HttpOnly; Max-Age=86400",
  };
  return { state, save, headers };
}
const originKey = process.env.ORIGIN_KEY;
const server = Bun.serve({
  hostname: originKey ? "0.0.0.0" : "127.0.0.1",
  port: 4748,
  async fetch(req) {
    const url = new URL(req.url);
    if (originKey) {
      if (req.headers.get("x-studio-key") !== originKey)
        return new Response(null, {status:403});
      url.hostname="127.0.0.1";
      url.port="4748";
      url.protocol="http:";
      url.pathname=req.headers.get("x-studio-route") || "/";
    }
    const path = url.pathname;
    if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1")
      return new Response(null, { status: 403 });
    if (/^\/assets\/[a-zA-Z0-9_.-]+$/.test(path)) {
      const file = Bun.file(path.slice(1));
      if (await file.exists())
        return new Response(file, {
          headers: { "Cache-Control": "public,max-age=0,must-revalidate" },
        });
      return new Response(null, { status: 404 });
    }
    if (req.method === "POST" && req.headers.get("origin") !== url.origin)
      return new Response(null, { status: 403 });
    const data = req.method === "POST" ? await req.formData() : null;
    const { state, save, headers } = session(req);
    const redirect = (location: string) =>
      new Response(null, { status: 303, headers: { ...headers, location } });
    if (data) {
      const readField = (k: string) => String(data.get(k) ?? "");
      const id = Number(readField("id"));
      const place = readField("city");
      let to = "/cart";
      if (path === "/edition") {
        state.edition = readField("edition") === "before" ? "before" : "after";
        const back = readField("return_to");
        to = /^\/(?!\/)[a-z0-9/=?#&-]*$/i.test(back) ? back : "/";
      } else if (path === "/cart/add") {
        if (!products.some((p) => p.variants.some((v) => v.id === id)))
          return redirect("/collections/all");
        const line = state.bag.find((l) => l.id === id);
        if (line) line.quantity = Math.min(9, line.quantity + 1);
        else state.bag.push({ id, quantity: 1 });
      } else if (path === "/cart") {
        const edits = data.getAll("updates[]");
        if (
          edits.length === state.bag.length &&
          edits.every((q) => /^[0-9]$/.test(String(q)))
        )
          state.bag = state.bag
            .map((l, i) => ({ ...l, quantity: Number(edits[i]) }))
            .filter((l) => l.quantity);
        to = data.has("checkout") ? "/checkout" : "/cart";
      } else if (path === "/checkout") {
        if (!state.bag.length || !places.includes(place))
          return redirect("/cart");
        state.destination = place;
        const cart = lines(state.bag, state.edition);
        const fee = shipping(place, state.edition, cart.total_price);
        to = "/checkout";
        if (
          data.has("purchase") &&
          fee !== null &&
          !cart.mismatch &&
          state.edition === "after" &&
          Number(data.get("total")) === cart.total_price + fee &&
          data.get("quoted_city") === place
        ) {
          const number = "MV-" + crypto.randomUUID().slice(0, 8).toUpperCase();
          state.orders.unshift({ number, city: place, delivery: fee, cart });
          state.bag = [];
          to = "/orders/" + number;
        }
      } else return new Response(null, { status: 404 });
      save();
      return redirect(to);
    }
    const product = products.find((p) => path === p.url);
    const receipt = state.orders.find((o) => path === "/orders/" + o.number);
    if (path === "/checkout" && !state.bag.length) return redirect("/cart");
    const name = product
      ? "product"
      : receipt
        ? "order"
        : (
            {
              "/": "index",
              "/collections/all": "collection",
              "/cart": "cart",
              "/checkout": "checkout",
              "/orders": "orders",
            } as Record<string, string>
          )[path] || "404";
    const cart = lines(state.bag, state.edition);
    const ctx = {
      request: { host: url.hostname, page_type: name },
      routes,
      settings: {},
      shop: { name: "Mehrveil" },
      page_title:
        product?.title ??
        (
          {
            index: "Eau de parfum",
            collection: "The collection",
            orders: "Order history",
          } as Record<string, string>
        )[name] ??
        name,
      collections: { all: { products } },
      product: product && {
        ...product,
        selected_or_first_available_variant:
          product.variants.find(
            (v) => v.id === Number(url.searchParams.get("variant")),
          ) ?? product.variants[0],
      },
      cart,
      preview: {
        ...state,
        places,
        receipt,
        fee: shipping(state.destination, state.edition, cart.total_price),
        path: path + url.search,
      },
    };
    let body = "";
    if (["checkout", "order", "orders"].includes(name))
      body = await liquid.parseAndRender(
        await read("preview/" + name + ".liquid"),
        ctx,
      );
    else {
      const template = JSON.parse(await read("templates/" + name + ".json"));
      for (const id of template.order) {
        const section = template.sections[id];
        const code = (
          await read("sections/" + section.type + ".liquid")
        ).replace(/{% schema %}[\s\S]*?{% endschema %}/g, "");
        body += await liquid.parseAndRender(code, { ...ctx, section });
      }
    }
    const html = await liquid.parseAndRender(
      await read("layout/theme.liquid"),
      { ...ctx, content_for_layout: body },
    );
    return new Response(html, { headers, status: name === "404" ? 404 : 200 });
  },
});
console.log("Mehrveil listening on", server.url.href);
