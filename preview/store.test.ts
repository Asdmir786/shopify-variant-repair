import { expect, test } from "bun:test";
import { lines, shipping } from "./store";
test("variant mapping is repaired without losing the requested quantity or size", () => {
  const source = [
    { id: 103, quantity: 2 },
    { id: 112, quantity: 1 },
  ];
  const broken = lines(source, "before");
  expect(broken.mismatch).toBe(true);
  expect(broken.items[0].variant.title).toBe("30 ml");
  const repaired = lines(source, "after");
  expect(repaired.mismatch).toBe(false);
  expect(repaired.items[0].variant.title).toBe("100 ml");
  expect(repaired.total_price).toBe(2 * 2080000 + 1400000);
  expect(repaired.item_count).toBe(3);
});
test("shipping restores missing zone, preserves Lahore, applies threshold", () => {
  expect(shipping("Karachi", "before", 890000)).toBeNull();
  expect(shipping("Lahore", "before", 890000)).toEqual(20000);
  expect(shipping("Karachi", "after", 890000)).toEqual(35000);
  expect(shipping("Multan", "after", 2000000)).toBe(0);
});
test("invalid sizes, destinations and quantities are rejected", () => {
  expect(() => lines([{ id: 800, quantity: 1 }], "after")).toThrow();
  expect(() => lines([{ id: 103, quantity: -1 }], "after")).toThrow();
  expect(() => shipping("Unknown", "after", 890000)).toThrow();
});
test("all six bottles retain three distinct variants and prices", () => {
  const selected = Array.from({ length: 6 }, (_, n) =>
    [101, 102, 103].map((id) => ({ id: n * 10 + id, quantity: 1 })),
  ).flat();
  const bag = lines(selected, "after");
  expect(new Set(bag.items.map((item) => item.product.handle)).size).toBe(6);
  expect(new Set(bag.items.map((item) => item.variant.id)).size).toBe(18);
  expect(bag.mismatch).toBe(false);
  expect(lines(selected, "before").mismatch).toBe(true);
});
