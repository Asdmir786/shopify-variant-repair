export const products = [
  {
    title: "Aurelle",
    handle: "aurelle",
    type: "Solar floral",
    description:
      "A flash of bergamot gives way to orange blossom, warmed by a thread of saffron. A soft trail of sandalwood lingers on the skin.",
    price: 890000,
  },
  {
    title: "Rose Dusk",
    handle: "rose-dusk",
    type: "Velvet floral",
    description:
      "Blackcurrant and pink pepper open into a garden of Damask roses. A ribbon of pale musk follows you out into the night.",
    price: 940000,
  },
  {
    title: "Nocturne",
    handle: "nocturne",
    type: "Smoky woods",
    description:
      "Cardamom cracked over dark tea. As the spice quiets, dry cedar and amber resin rise through a trace of woodsmoke.",
    price: 990000,
  },
  {
    title: "Serein",
    handle: "serein",
    type: "Green citrus",
    description:
      "A torn fig leaf leaves a trace of sap on your fingers. Neroli brightens the green, then vetiver cools it like rain on garden soil.",
    price: 910000,
  },
  {
    title: "Iris Silk",
    handle: "iris-silk",
    type: "Powdery floral",
    description:
      "Iris and white musk settle into the folds of a silk scarf. A little violet leaf keeps the powder soft and green.",
    price: 1040000,
  },
  {
    title: "Santal Rouge",
    handle: "santal-rouge",
    type: "Spiced woods",
    description:
      "The first taste of a sour cherry, sharpened with saffron. Hours later, a deep sandalwood note warms the skin.",
    price: 1130000,
  },
].map((p, index) => ({
  ...p,
  id: index + 1,
  url: "/products/" + p.handle,
  featured_image: "veil-" + (index + 1) + ".webp",
  variants: ["30 ml", "50 ml", "100 ml"].map((title, i) => ({
    id: 101 + 10 * index + i,
    title,
    price: p.price + [0, 460000, 1190000][i],
    available: true,
  })),
}));
export type Bag = { id: number; quantity: number }[];
export type Edition = "before" | "after";
export const places = ["Lahore", "Karachi", "Islamabad", "Peshawar", "Multan"];
export function lines(bag: Bag, edition: Edition) {
  const items = bag.map(({ id, quantity }) => {
    const product = products.find((p) => p.variants.some((v) => v.id === id));
    const chosen = product?.variants.find((v) => v.id === id);
    if (
      !product ||
      !chosen ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 9
    )
      throw Error("Invalid line item.");
    // Reproduce the original lookup by product, which drops the selected size.
    const variant = edition === "before" ? product.variants[0] : chosen;
    return {
      key: id,
      quantity,
      product,
      variant,
      chosen,
      url: product.url + "?variant=" + chosen.id,
      final_line_price: quantity * variant.price,
    };
  });
  return {
    items,
    total_price: items.reduce((t, i) => t + i.final_line_price, 0),
    item_count: items.reduce((t, i) => t + i.quantity, 0),
    mismatch: items.some((i) => i.chosen.id !== i.variant.id),
  };
}
export function shipping(destination: string, edition: Edition, total: number) {
  if (!places.includes(destination)) throw Error("Select a valid destination.");
  if (edition === "before" && destination !== "Lahore") return null;
  return total >= 2000000 ? 0 : destination === "Lahore" ? 20000 : 35000;
}
