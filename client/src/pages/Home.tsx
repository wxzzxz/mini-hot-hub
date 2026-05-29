import { HotCard } from "../components/HotCard";
import { useHotList } from "../hooks/useHotList";

const pageTitle = "\u8ff7\u4f60\u4eca\u65e5\u70ed\u699c";
const pageDescription = "\u4e00\u9875\u6d4f\u89c8\u5fae\u535a\u3001\u77e5\u4e4e\u3001B \u7ad9\u70ed\u95e8\u5185\u5bb9\u3002";

function formatTtlMinutes(ttlSec: number) {
  return Math.max(1, Math.round(ttlSec / 60));
}

export function Home() {
  const { cacheTtlSec, error, loading, platforms, refreshAll, retry, retryPlatform } = useHotList();
  const footerText = `本站为个人学习项目；数据来源于各平台公开信息，非官方；更新频率约 ${formatTtlMinutes(
    cacheTtlSec
  )} 分钟；如有侵权或违规请联系：contact@example.com。`;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div>
          <h1>{pageTitle}</h1>
          <p className="header-note">{pageDescription}</p>
        </div>
        <button className="refresh-button" type="button" onClick={refreshAll}>
          刷新
        </button>
      </header>

      <main>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : error ? (
          <HotCard error={error} onRetry={retry} />
        ) : (
          <div className="hot-grid">
            {platforms.map((platform) => (
              <HotCard
                key={platform.source}
                data={platform}
                error={platform.error ? platform.message ?? "该平台暂时获取失败，请稍后重试。" : undefined}
                onRetry={() => retryPlatform(platform.source)}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="site-footer">{footerText}</footer>
    </div>
  );
}
