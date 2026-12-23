type DemoOrder = {
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  hoursAgo: number;
  delivery: "bishkek" | "regions";
  city: string;
  address: string;
  items: [sku: string, quantity: number][];
};

const HOME = {
  delivery: "bishkek",
  city: "Бишкек",
  address: "Демо-адрес, дом 1",
} as const;

/** Invented orders of the demo customer, from the oldest to the newest. */
export const demoOrders: DemoOrder[] = [
  {
    ...HOME,
    status: "delivered",
    hoursAgo: 24 * 21,
    items: [
      ["SOFA-NARYN-BROWN", 1],
      ["CUSHION-KYRCHYN-YELLOW", 2],
    ],
  },
  {
    ...HOME,
    status: "cancelled",
    hoursAgo: 24 * 15,
    items: [["WARDROBE-UZGEN-BROWN", 1]],
  },
  {
    status: "delivered",
    hoursAgo: 24 * 6,
    delivery: "regions",
    city: "Каракол",
    address: "Демо-адрес, дом 2",
    items: [
      ["PENDANT-TASH-RABAT-COPPER", 2],
      ["VASE-SAIMALUU-TASH-WHITE", 1],
    ],
  },
  {
    ...HOME,
    status: "shipped",
    hoursAgo: 50,
    items: [["SIDEBOARD-ARSLANBOB-NATURAL", 1]],
  },
  {
    ...HOME,
    status: "confirmed",
    hoursAgo: 20,
    items: [["CHAIR-SARY-CHELEK-GRAY", 4]],
  },
  {
    ...HOME,
    status: "pending",
    hoursAgo: 1,
    items: [["ARMCHAIR-TALAS-YELLOW", 1]],
  },
];
