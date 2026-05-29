import { useCallback, useEffect, useState } from "react";
import { fetchAllHot, fetchHotPlatform } from "../api/hot";
import type { HotPlatform, HotSource } from "../types/hot";

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function createErrorPlatforms(message: string): HotPlatform[] {
  const updatedAt = new Date().toISOString();

  return [
    { source: "weibo", sourceName: "Weibo", listName: "Hot Search", updatedAt, items: [], error: true, message },
    { source: "zhihu", sourceName: "Zhihu", listName: "Hot List", updatedAt, items: [], error: true, message },
    { source: "bilibili", sourceName: "Bilibili", listName: "Popular", updatedAt, items: [], error: true, message }
  ];
}

export function useHotList() {
  const [platforms, setPlatforms] = useState<HotPlatform[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [cacheTtlSec, setCacheTtlSec] = useState(600);

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    setError(undefined);

    try {
      await wait(500);
      const data = await fetchAllHot(refresh);
      setPlatforms(data.platforms);
      setCacheTtlSec(data.cacheTtlSec ?? 600);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Hot list request failed.";
      setPlatforms(createErrorPlatforms(message));
      setError(undefined);
    } finally {
      setLoading(false);
    }
  }, []);

  const retryPlatform = useCallback(async (source: HotSource) => {
    const previous = platforms.find((platform) => platform.source === source);

    setPlatforms((items) =>
      items.map((platform) =>
        platform.source === source
          ? {
              ...platform,
              error: undefined,
              message: undefined,
              items: []
            }
          : platform
      )
    );

    try {
      const next = await fetchHotPlatform(source, true);
      setPlatforms((items) => items.map((platform) => (platform.source === source ? next : platform)));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Hot list request failed.";
      setPlatforms((items) =>
        items.map((platform) =>
          platform.source === source
            ? {
                ...(previous ?? platform),
                items: [],
                error: true,
                message
              }
            : platform
        )
      );
    }
  }, [platforms]);

  useEffect(() => {
    void load(false);
  }, [load]);

  return {
    cacheTtlSec,
    error,
    loading,
    platforms,
    refreshAll: () => load(true),
    retry: () => load(true),
    retryPlatform
  };
}
