import type { Metadata } from "next";
import "./globals.css";

// 页面元数据：浏览器标签标题与页面描述
export const metadata: Metadata = {
  title: "用户管理系统",
  description: "Next.js + SQL Server 用户管理示例",
};

// 根布局：包裹所有页面的公共结构
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
