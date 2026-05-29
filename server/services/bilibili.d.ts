export interface BilibiliHotItem {
  rank: number;
  title: string;
  heat?: string;
  url: string;
}

export function fetchBilibiliHotItems(): Promise<BilibiliHotItem[]>;
