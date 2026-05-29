const ZHIHU_TOP_SEARCH_URL = "https://www.zhihu.com/api/v4/search/top_search";

const DESKTOP_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function createZhihuSearchUrl(query) {
  return `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(query)}`;
}

export async function fetchZhihuHotItems() {
  try {
    const response = await fetch(ZHIHU_TOP_SEARCH_URL, {
      headers: {
        Accept: "application/json, text/plain, */*",
        Referer: "https://www.zhihu.com/topsearch",
        "User-Agent": DESKTOP_USER_AGENT
      }
    });

    if (!response.ok) {
      throw new Error(`upstream status ${response.status}`);
    }

    const payload = await response.json();

    // Zhihu topsearch JSON currently exposes rows at:
    // payload.top_search.words
    // Field mapping:
    // - row.display_query / row.query: title
    // - row.query: search keyword used to build the target URL
    // - no stable heat field is provided by this endpoint, so heat is hidden
    // If the upstream shape changes, this is the mapping to revisit first.
    const rows = asArray(payload?.top_search?.words);

    const items = rows
      .map((row, index) => {
        const title = getText(row?.display_query) || getText(row?.query);
        const query = getText(row?.query) || title;

        if (!title) {
          return undefined;
        }

        return {
          rank: index + 1,
          title,
          url: createZhihuSearchUrl(query)
        };
      })
      .filter(Boolean)
      .slice(0, 10);

    if (items.length === 0) {
      throw new Error("upstream JSON did not contain top_search.words items");
    }

    return items;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to fetch Zhihu topsearch JSON: ${message}`);
  }
}
