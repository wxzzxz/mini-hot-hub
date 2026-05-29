import type { HotPlatform } from "../types/hot";
import { HotCard } from "./HotCard";

interface HotListProps {
  platforms: HotPlatform[];
}

export function HotList({ platforms }: HotListProps) {
  return (
    <div className="hot-grid">
      {platforms.map((platform) => (
        <HotCard
          key={platform.source}
          loading={false}
          error={platform.error ? platform.message ?? "该平台暂时获取失败。" : undefined}
          data={platform}
        />
      ))}
    </div>
  );
}
