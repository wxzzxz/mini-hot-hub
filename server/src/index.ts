import cors from "cors";
import express from "express";
import { fetchBilibiliHotItems } from "../services/bilibili.js";
import { fetchWeiboHotItems } from "../services/weibo.js";
import { fetchZhihuHotItems } from "../services/zhihu.js";
import { getCache, getDefaultTtlSec, setCache } from "../utils/cache.js";

type HotSource = "weibo" | "zhihu" | "bilibili";

interface HotItem {
  rank: number;
  title: string;
  heat?: string;
  url: string;
}

interface HotPlatform {
  source: HotSource;
  sourceName: string;
  listName: string;
  updatedAt: string;
  items: HotItem[];
  error?: boolean;
  message?: string;
}

const PORT = Number(process.env.PORT ?? 3001);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

const app = express();

app.use(
  cors({
    origin: CLIENT_ORIGIN
  })
);
app.use(express.json());
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

const hotItems: Record<HotSource, HotItem[]> = {
  weibo: [
    { rank: 1, title: "Weibo hot topic 1", heat: "1287w", url: "https://s.weibo.com/top/summary" },
    { rank: 2, title: "Weibo hot topic 2", heat: "943w", url: "https://s.weibo.com/top/summary" },
    { rank: 3, title: "Weibo hot topic 3", heat: "812w", url: "https://s.weibo.com/top/summary" },
    { rank: 4, title: "Weibo hot topic 4", heat: "756w", url: "https://s.weibo.com/top/summary" },
    { rank: 5, title: "Weibo hot topic 5", heat: "689w", url: "https://s.weibo.com/top/summary" },
    { rank: 6, title: "Weibo hot topic 6", heat: "542w", url: "https://s.weibo.com/top/summary" },
    { rank: 7, title: "Weibo hot topic 7", heat: "501w", url: "https://s.weibo.com/top/summary" },
    { rank: 8, title: "Weibo hot topic 8", heat: "436w", url: "https://s.weibo.com/top/summary" },
    { rank: 9, title: "Weibo hot topic 9", heat: "392w", url: "https://s.weibo.com/top/summary" },
    { rank: 10, title: "Weibo hot topic 10", heat: "351w", url: "https://s.weibo.com/top/summary" }
  ],
  zhihu: [
    { rank: 1, title: "Zhihu hot question 1", heat: "618w", url: "https://www.zhihu.com/hot" },
    { rank: 2, title: "Zhihu hot question 2", heat: "502w", url: "https://www.zhihu.com/hot" },
    { rank: 3, title: "Zhihu hot question 3", heat: "476w", url: "https://www.zhihu.com/hot" },
    { rank: 4, title: "Zhihu hot question 4", heat: "421w", url: "https://www.zhihu.com/hot" },
    { rank: 5, title: "Zhihu hot question 5", heat: "388w", url: "https://www.zhihu.com/hot" },
    { rank: 6, title: "Zhihu hot question 6", heat: "344w", url: "https://www.zhihu.com/hot" },
    { rank: 7, title: "Zhihu hot question 7", heat: "311w", url: "https://www.zhihu.com/hot" },
    { rank: 8, title: "Zhihu hot question 8", heat: "279w", url: "https://www.zhihu.com/hot" },
    { rank: 9, title: "Zhihu hot question 9", heat: "243w", url: "https://www.zhihu.com/hot" },
    { rank: 10, title: "Zhihu hot question 10", heat: "219w", url: "https://www.zhihu.com/hot" }
  ],
  bilibili: [
    { rank: 1, title: "Bilibili popular video 1", heat: "421w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 2, title: "Bilibili popular video 2", heat: "367w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 3, title: "Bilibili popular video 3", heat: "326w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 4, title: "Bilibili popular video 4", heat: "291w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 5, title: "Bilibili popular video 5", heat: "268w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 6, title: "Bilibili popular video 6", heat: "237w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 7, title: "Bilibili popular video 7", heat: "205w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 8, title: "Bilibili popular video 8", heat: "188w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 9, title: "Bilibili popular video 9", heat: "166w views", url: "https://www.bilibili.com/v/popular/rank/all" },
    { rank: 10, title: "Bilibili popular video 10", heat: "143w views", url: "https://www.bilibili.com/v/popular/rank/all" }
  ]
};

const platformMeta: Record<HotSource, Pick<HotPlatform, "sourceName" | "listName">> = {
  weibo: { sourceName: "Weibo", listName: "Hot Search" },
  zhihu: { sourceName: "Zhihu", listName: "Hot List" },
  bilibili: { sourceName: "Bilibili", listName: "Popular" }
};

function isHotSource(source: string): source is HotSource {
  return source === "weibo" || source === "zhihu" || source === "bilibili";
}

function createHotPlatform(source: HotSource): HotPlatform {
  return {
    source,
    ...platformMeta[source],
    updatedAt: new Date().toISOString(),
    items: hotItems[source]
  };
}

async function createWeiboHotPlatform(): Promise<HotPlatform> {
  try {
    const items = await fetchWeiboHotItems();

    return {
      source: "weibo",
      ...platformMeta.weibo,
      updatedAt: new Date().toISOString(),
      items
    };
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);

    return {
      source: "weibo",
      ...platformMeta.weibo,
      updatedAt: new Date().toISOString(),
      items: [],
      error: true,
      message: "\u5fae\u535a\u70ed\u641c\u6682\u65f6\u83b7\u53d6\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5\u3002"
    };
  }
}

async function createZhihuHotPlatform(): Promise<HotPlatform> {
  try {
    const items = await fetchZhihuHotItems();

    return {
      source: "zhihu",
      ...platformMeta.zhihu,
      updatedAt: new Date().toISOString(),
      items
    };
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);

    return {
      source: "zhihu",
      ...platformMeta.zhihu,
      updatedAt: new Date().toISOString(),
      items: [],
      error: true,
      message: "\u77e5\u4e4e\u70ed\u699c\u6682\u65f6\u83b7\u53d6\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5\u3002"
    };
  }
}

async function createBilibiliHotPlatform(): Promise<HotPlatform> {
  try {
    const items = await fetchBilibiliHotItems();

    return {
      source: "bilibili",
      ...platformMeta.bilibili,
      updatedAt: new Date().toISOString(),
      items
    };
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);

    return {
      source: "bilibili",
      ...platformMeta.bilibili,
      updatedAt: new Date().toISOString(),
      items: [],
      error: true,
      message: "Bilibili ranking is temporarily unavailable."
    };
  }
}

async function createHotPlatformWithFallback(source: HotSource): Promise<HotPlatform> {
  if (source === "weibo") {
    return createWeiboHotPlatform();
  }

  if (source === "zhihu") {
    return createZhihuHotPlatform();
  }

  return createBilibiliHotPlatform();
}

async function getHotPlatform(source: HotSource, refresh = false): Promise<HotPlatform> {
  const cacheKey = `hot:${source}`;
  const forceFail = source === "weibo" && process.env.MOCK_FAIL_WEIBO === "1";

  if (!refresh && !forceFail) {
    const cached = getCache(cacheKey) as HotPlatform | undefined;

    if (cached) {
      console.log(`[cache hit] ${cacheKey}`);
      return cached;
    }
  }

  const platform = await createHotPlatformWithFallback(source);

  if (!platform.error) {
    setCache(cacheKey, platform);
  }

  return platform;
}

async function getHotPlatformSafe(source: HotSource, refresh = false): Promise<HotPlatform> {
  try {
    return await getHotPlatform(source, refresh);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);

    return {
      source,
      ...platformMeta[source],
      updatedAt: new Date().toISOString(),
      items: [],
      error: true,
      message: `${platformMeta[source].sourceName} hot list is temporarily unavailable.`
    };
  }
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/hot", async (req, res) => {
  const refresh = req.query.refresh === "1";
  const platforms = await Promise.all([
    getHotPlatformSafe("weibo", refresh),
    getHotPlatformSafe("zhihu", refresh),
    getHotPlatformSafe("bilibili", refresh)
  ]);

  res.json({
    cacheTtlSec: getDefaultTtlSec(),
    platforms
  });
});

app.get("/api/hot/:source", async (req, res) => {
  const { source } = req.params;
  const refresh = req.query.refresh === "1";

  if (!isHotSource(source)) {
    res.status(404).json({
      error: true,
      message: `Unknown hot source: ${source}`
    });
    return;
  }

  const platform = await getHotPlatform(source, refresh);
  res.json(platform);
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
