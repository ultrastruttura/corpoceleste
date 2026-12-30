import { afterEach, expect, it, vi } from "vitest";
import { changeSize, consumeOrderSnapshot, saveOrderSnapshot } from "../../src/scripts/cart";

function setup() {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key),
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
  vi.stubGlobal("window", { dispatchEvent: vi.fn() });
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("sessionStorage", storage);
  return values;
}
afterEach(() => vi.unstubAllGlobals());

it("keeps all units when the target size cannot fit a merged line", () => {
  const values = setup();
  window.__catalog = { products: [{
    id: "tee", title: "Tee", sizes: ["S", "M"], stock: { S: 3, M: 2 },
    price: 40, status: "available", print: "", imageAlt: "", artistName: "",
  }] };
  const key = "corpoceleste-cart";
  values.set(key, JSON.stringify([{ id: "tee", size: "S", qty: 2 }, { id: "tee", size: "M", qty: 1 }]));
  changeSize("tee", "S", "M");
  expect(JSON.parse(values.get(key)!)).toMatchObject([{ size: "S", qty: 2 }, { size: "M", qty: 1 }]);
});

it("consumes a matching bank confirmation once and preserves a new cart", () => {
  const values = setup();
  const key = "corpoceleste-cart";
  values.set(key, '[{"qty":1,"price":40}]');
  saveOrderSnapshot(5, "new");
  expect(consumeOrderSnapshot("old")).toBeNull();
  expect(consumeOrderSnapshot("new")?.total).toBe(45);
  expect(values.get(key)).toBe("[]");
  values.set(key, '[{"qty":2,"price":40}]');
  expect(consumeOrderSnapshot("new")).toBeNull();
  expect(JSON.parse(values.get(key)!)[0].qty).toBe(2);
});
