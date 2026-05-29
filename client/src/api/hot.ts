import type { HotPlatform, HotSource } from "../types/hot";

interface HotListResponse {
  cacheTtlSec?: number;
  platforms: HotPlatform[];
}

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

async function requestHot<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export function fetchHotPlatform(source: HotSource, refresh = false): Promise<HotPlatform> {
  return requestHot<HotPlatform>(`/api/hot/${source}${refresh ? "?refresh=1" : ""}`);
}

export async function fetchAllHot(refresh = false): Promise<HotListResponse> {
  const data = await requestHot<HotListResponse>(`/api/hot${refresh ? "?refresh=1" : ""}`);
  return data;
}
