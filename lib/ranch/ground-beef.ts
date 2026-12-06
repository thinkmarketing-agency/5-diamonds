export const groundProducts = {
  ground: { label: "Ground beef", blends: [{ lean: 80, price: 9 }, { lean: 85, price: 10 }, { lean: 90, price: 11 }, { lean: 95, price: 12 }] },
  patties: { label: "Hamburger patties", blends: [{ lean: 80, price: 10 }, { lean: 90, price: 13 }] },
};
export type GroundProduct = keyof typeof groundProducts;

export const groundBeefOrderLimits = { min: 5, max: 50 };

export function validGroundBeefWeight(pounds: number) {
  return Number.isInteger(pounds) && pounds >= groundBeefOrderLimits.min && pounds <= groundBeefOrderLimits.max;
}

export function groundBeefOrder(lean: number, pounds: number) {
  const blend = groundProducts.ground.blends.find(blend => blend.lean === lean);
  if (!blend || !validGroundBeefWeight(pounds)) return;
  return {
    label: `${blend.lean}/${100 - blend.lean} Ground Beef`,
    unitPrice: blend.price,
    pounds,
    total: blend.price * pounds,
  };
}
