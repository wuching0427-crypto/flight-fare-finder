// Routes users can subscribe to. Add a new route by adding one entry here.
export type FlightRoute = {
  id: string;
  origin: string;
  originName: string;
  destination: string;
  destinationName: string;
  /** Rough recent one-way fare in TWD, used only as a hint for the target price. */
  typicalPrice: number;
  isNew?: boolean;
};

export const ROUTES: FlightRoute[] = [
  {
    id: "TPE-TYO",
    origin: "TPE",
    originName: "台北",
    destination: "TYO",
    destinationName: "東京",
    typicalPrice: 9000,
  },
  {
    id: "TPE-SEL",
    origin: "TPE",
    originName: "台北",
    destination: "SEL",
    destinationName: "首爾",
    typicalPrice: 7000,
  },
  {
    id: "TPE-LON",
    origin: "TPE",
    originName: "台北",
    destination: "LON",
    destinationName: "倫敦",
    typicalPrice: 28000,
    isNew: true,
  },
];

export function findRoute(id: string): FlightRoute | undefined {
  return ROUTES.find((r) => r.id === id);
}

export function formatTwd(n: number): string {
  return `NT$ ${n.toLocaleString("zh-TW")}`;
}
