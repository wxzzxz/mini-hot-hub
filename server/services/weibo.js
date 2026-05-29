const WEIBO_HOT_URL = "https://weibo.com/ajax/side/hotSearch";

const MOBILE_USER_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function createWeiboSearchUrl(title) {
  return `https://s.weibo.com/weibo?q=${encodeURIComponent(title)}`;
}

export async function fetchWeiboHotItems() {
  try {
    if (process.env.MOCK_FAIL_WEIBO === "1") {
      throw new Error("MOCK_FAIL_WEIBO=1");
    }

    const response = await fetch(WEIBO_HOT_URL, {
      headers: {
        "User-Agent": MOBILE_USER_AGENT,
        Referer: "https://weibo.com/hot/search"
      }
    });

    if (!response.ok) {
      throw new Error(`upstream status ${response.status}`);
    }

    const payload = await response.json();

    // Weibo hot-search JSON currently exposes hot rows at:
    // payload.data.realtime
    // Field mapping:
    // - row.realpos / row.rank: ranking position
    // - row.word / row.note / row.word_scheme: topic title
    // - row.num: heat value
    // - row.word_scheme: search keyword used to build the Weibo search URL
    // If the upstream shape changes, this is the mapping to revisit first.
    const realtime = asArray(payload?.data?.realtime);

    const items = realtime
      .map((row, index) => {
        const title =
          getText(row?.word) ||
          getText(row?.note) ||
          getText(row?.word_scheme);

        if (!title) {
          return undefined;
        }

        const heat = typeof row?.num === "number" ? String(row.num) : getText(row?.num);
        const keyword = getText(row?.word_scheme) || title;

        return {
          rank: Number(row?.realpos) || Number(row?.rank) || index + 1,
          title,
          heat: heat || undefined,
          url: createWeiboSearchUrl(keyword)
        };
      })
      .filter(Boolean)
      .slice(0, 10);

    if (items.length === 0) {
      throw new Error("upstream JSON did not contain data.realtime hot items");
    }

    return items;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to fetch Weibo hot search JSON: ${message}`);
  }
}
