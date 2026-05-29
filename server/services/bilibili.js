const BILIBILI_POPULAR_URL = "https://api.bilibili.com/x/web-interface/popular?ps=10&pn=1";

const DESKTOP_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function createBilibiliUrl(bvid, aid) {
  if (getText(bvid)) {
    return `https://www.bilibili.com/video/${bvid}`;
  }

  return aid ? `https://www.bilibili.com/video/av${aid}` : "https://www.bilibili.com/v/popular/rank/all";
}

export async function fetchBilibiliHotItems() {
  try {
    const response = await fetch(BILIBILI_POPULAR_URL, {
      headers: {
        Accept: "application/json, text/plain, */*",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        Origin: "https://www.bilibili.com",
        Referer: "https://www.bilibili.com/v/popular/all",
        "User-Agent": DESKTOP_USER_AGENT
      }
    });

    if (!response.ok) {
      throw new Error(`upstream status ${response.status}`);
    }

    const payload = await response.json();

    if (payload?.code !== 0) {
      throw new Error(`upstream code ${payload?.code}: ${payload?.message ?? "unknown error"}`);
    }

    // Bilibili popular JSON currently exposes popular rows at:
    // payload.data.list
    // Field mapping:
    // - row.title: video title
    // - row.stat.view: view count used as heat
    // - row.bvid / row.aid: video URL identity
    // If the upstream shape changes, this is the mapping to revisit first.
    const rows = asArray(payload?.data?.list);

    const items = rows
      .map((row, index) => {
        const title = getText(row?.title);

        if (!title) {
          return undefined;
        }

        const view = Number(row?.stat?.view);

        return {
          rank: index + 1,
          title,
          heat: Number.isFinite(view) ? `${view} views` : undefined,
          url: createBilibiliUrl(row?.bvid, row?.aid)
        };
      })
      .filter(Boolean)
      .slice(0, 10);

    if (items.length === 0) {
      throw new Error("upstream JSON did not contain data.list popular items");
    }

    return items;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to fetch Bilibili popular JSON: ${message}`);
  }
}
