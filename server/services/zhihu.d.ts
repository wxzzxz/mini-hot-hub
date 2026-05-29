export interface ZhihuHotItem {
  rank: number;
  title: string;
  heat?: string;
  url: string;
}

export function fetchZhihuHotItems(): Promise<ZhihuHotItem[]>;
