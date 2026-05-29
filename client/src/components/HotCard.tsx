import type { HotPlatform } from "../types/hot";

interface HotCardProps {
  loading?: boolean;
  error?: string;
  data?: HotPlatform;
  onRetry?: () => void;
}

function formatRelativeTime(value?: string) {
  if (!value) {
    return "更新时间未知";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "更新时间未知";
  }

  const diffMs = Math.max(0, Date.now() - date.getTime());
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) {
    return "更新于刚刚";
  }

  if (diffMinutes < 60) {
    return `更新于 ${diffMinutes} 分钟前`;
  }

  const diffHours = Math.floor(diffMinutes / 60);

  if (diffHours < 24) {
    return `更新于 ${diffHours} 小时前`;
  }

  return `更新于 ${Math.floor(diffHours / 24)} 天前`;
}

export function HotCard({ loading = false, error, data, onRetry }: HotCardProps) {
  const sourceName = data?.sourceName ?? "热榜";
  const listName = data?.listName ?? "加载中";
  const hasItems = Boolean(data?.items.length);

  return (
    <section className="hot-card">
      <div className="hot-card__header">
        <div>
          <h2>{sourceName}</h2>
          <p>{listName}</p>
        </div>
      </div>

      {loading ? (
        <div className="hot-card__loading" aria-live="polite">
          <div className="skeleton-line skeleton-line--wide" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-line--short" />
          <span>加载中...</span>
        </div>
      ) : error ? (
        <div className="hot-card__error">
          <p>{error}</p>
          <button className="retry-button" type="button" onClick={onRetry}>
            点击重试
          </button>
        </div>
      ) : data && hasItems ? (
        <ol className="hot-list">
          {data.items.map((item) => (
            <li className="hot-list__item" key={`${data.source}-${item.rank}`}>
              <span className="hot-list__rank">{item.rank}</span>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.title}
              </a>
              {item.heat ? <span className="hot-list__heat">{item.heat}</span> : null}
            </li>
          ))}
        </ol>
      ) : (
        <div className="hot-card__empty">暂无数据</div>
      )}

      <div className="hot-card__footer">{formatRelativeTime(data?.updatedAt)}</div>
    </section>
  );
}
