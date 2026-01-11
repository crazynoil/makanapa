export interface FoodItem {
  id: string;
  name: string;
  price: string;
  tags: string[];
  mapsUrl?: string;
  lastPicked: Date | null;
}

export interface GachaResult {
  item: FoodItem;
  totalCandidates: number;
  weight: number;
}

export interface FilterOptions {
  tags: string[];
}
