export const groundProducts = {
  ground: { label: "Ground beef", blends: [{ lean: 80, price: 9 }, { lean: 85, price: 10 }, { lean: 90, price: 11 }, { lean: 95, price: 12 }] },
  patties: { label: "Hamburger patties", blends: [{ lean: 80, price: 10 }, { lean: 90, price: 13 }] },
};
export type GroundProduct = keyof typeof groundProducts;
