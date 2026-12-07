export const groundProducts = {
  ground: { label: "Ground beef", blends: [{ lean: 80, price: 9 }, { lean: 85, price: 10 }, { lean: 90, price: 11 }, { lean: 95, price: 12 }] },
  patties: { label: "Hamburger patties", blends: [{ lean: 80, price: 10 }, { lean: 90, price: 13 }] },
};
export type GroundProduct = keyof typeof groundProducts;

export const minimumGroundProductPounds = 5;

export function validGroundProductWeight(pounds: number) {
  return Number.isSafeInteger(pounds) && pounds >= minimumGroundProductPounds;
}

export function groundProductOrder(product: GroundProduct, lean: number, pounds: number) {
  const blend = groundProducts[product].blends.find(blend => blend.lean === lean);
  if (!blend || !validGroundProductWeight(pounds) || !Number.isSafeInteger(blend.price * 100 * pounds)) return;
  return {
    label: `${blend.lean}/${100 - blend.lean} ${product === "ground" ? "Ground Beef" : "Hamburger Patties"}`,
    unitPrice: blend.price,
    pounds,
    total: blend.price * pounds,
  };
}
