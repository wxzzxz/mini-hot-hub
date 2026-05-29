export interface WeiboHotItem {
  rank: number;
  title: string;
  heat?: string;
  url: string;
}

export function fetchWeiboHotItems(): Promise<WeiboHotItem[]>;
