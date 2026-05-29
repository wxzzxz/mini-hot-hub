import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div>
          <p className="eyebrow">Mini Hot Hub</p>
          <h1>今日热搜</h1>
        </div>
        <p className="header-note">聚合微博、知乎、B 站热榜</p>
      </header>

      <main>{children}</main>

      <footer className="site-footer">
        学习项目，数据来源于公开热榜页面，仅供学习交流，非商用。
      </footer>
    </div>
  );
}
