# Mehrveil Parfums

[Live site](https://mehrveil-parfums.vercel.app/) · [Explore the collection](https://mehrveil-parfums.vercel.app/collections/all) · [Try Aurelle](https://mehrveil-parfums.vercel.app/products/aurelle?variant=103)

A Shopify Liquid storefront and independent checkout comparison for a fragrance house in Lahore. The local preview uses the theme's actual JSON templates, Liquid sections, assets and snippets. A Bun server renders them with LiquidJS and keeps synthetic orders and cart selections in SQLite. It does not connect to Shopify, a payment gateway, a carrier, or an email service.

## View the comparison

Run `bun install --frozen-lockfile` and `bun run dev` in this directory. Open [Mehrveil](http://127.0.0.1:4748/) or go directly to [Aurelle in 100 ml](http://127.0.0.1:4748/products/aurelle?variant=103).

1. Select **Before** in the header or the mobile navigation. Add the 100 ml bottle to the bag.
2. The local server deliberately maps the requested size to the product's first variant, 30 ml, and recalculates the price. Both sizes are visible in the bag.
3. Proceed to Checkout. Karachi has no rate in the original Lahore-only profile. Switch to **After**. The server now looks up the requested variant ID and calculates shipping for the selected city. The same bag now contains the 100 ml bottle.
4. Select **Save order**. Compare the size, amount and destination in [Order history](http://127.0.0.1:4748/orders).

The original checkout is intentionally blocked for this comparison. No purchase is possible. The preview generates a guest session per browser, with a one-day HTTP-only cookie. Its data persists in the ignored `.review/shop.sqlite` file. Use fictional data only.

## Shopify handoff

Run `bun run package` for the uploadable theme archive at `dist/mehrveil-theme.zip`. The package excludes the preview server, simulated checkout, test orders, tests and local records. The local version switch appears only when a preview object is provided. A connected store would use Shopify’s own cart and checkout.

For a dev-store review, create a manually sorted collection with handles `aurelle`, `rose-dusk`, `nocturne`, `serein`, `iris-silk` and `santal-rouge` in that order. Add each bottle's three size variants (30, 50 and 100 ml), its description, type and corresponding featured image (`assets/veil-1.webp` through `assets/veil-6.webp`). Select this collection in Theme settings. The home film follows the three signature fragrances across Lahore. The collection, fragrance index and finder include all six. Configure shipping zones, delivery, taxes and a test payment method in Shopify Admin.

This project has not been uploaded to a Shopify store. The checkout comparison demonstrates the logic locally. Independently verify theme rendering, product data, cart, rates and order creation in a Shopify development store before any launch. The custom local order pages are not Shopify checkout templates.

## Verification

- `bun run check` verifies TypeScript.
- `node preview/expanded.mjs` checks the film controls, keyboard navigation, expanded catalogue, scent matching and galleries with the preview server running.
- `bun test` verifies variant mapping, totals, invalid input, shipping thresholds and coverage.
- `bun run qa` checks navigation, finder, variants, shipping, cart, checkout and order history in Chrome. Start the preview first.
- `node preview/shots.mjs` captures representative desktop, mobile and tablet views under `.review`.
- `node preview/lahore.mjs` exercises the three scenes, fast forward and reverse scrolling, chapter navigation, reduced motion and returning from product pages.

## A day in Lahore

The home story follows the afternoon light in a courtyard, a flower market at dusk and tea by a night window. Each scene is linked to a fragrance. The animated dial follows the fictional timeline of the story and is independent of the local clock. Time markers double as jump controls. A visitor can use the collection shortcut to bypass the sequence. Reduced motion, short landscape screens and browsers without script get the same three stories as ordinary stacked articles.

The imagery is original campaign artwork created for this project. The locally served Cormorant Garamond and DM Sans fonts include their licenses under assets.

The three signature product galleries open on the bottle. Use the buttons, horizontal swipes or arrow keys to compare the ingredients and their Lahore setting. Changing size returns to the bottle. Other product handles use their featured image alone.


## Hosting

The public version serves the same assets through Vercel. The [hosting notes](hosting/README.md) describe the rendering service and the isolated visitor sessions.
