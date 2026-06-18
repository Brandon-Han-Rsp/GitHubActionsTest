"use client";
"use client";

import { useCallback, useEffect, useState } from "react";

// 对应 dbo.Users 表的用户数据结构
interface User {
  Id: number;
  Name: string | null;
  Email: string | null;
  CreatedAt: string | null;
}

export default function HomePage() {
  // 搜索关键词
  const [keyword, setKeyword] = useState("");
  // 用户列表
  const [users, setUsers] = useState<User[]>([]);
  // 加载状态
  const [loading, setLoading] = useState(false);
  // 错误信息
  const [error, setError] = useState<string | null>(null);

  /**
   * 请求 /api/users 接口获取用户列表
   * @param search 可选的搜索关键词
   */
  const fetchUsers = useCallback(async (search: string) => {
    setLoading(true);
    setError(null);

    try {
      // 有关键词时拼接 ?search= 查询参数
      const url = search
        ? `/api/users?search=${encodeURIComponent(search)}`
        : "/api/users";

      const res = await fetch(url);
      const json = await res.json();

      if (!res.ok) {
        // 接口返回错误状态码
        throw new Error(json.error || `请求失败 (${res.status})`);
      }

      setUsers(json.data ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : "未知错误";
      setError(message);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 首次加载时获取全部用户
  useEffect(() => {
    fetchUsers("");
  }, [fetchUsers]);

  // 点击搜索按钮
  const handleSearch = () => {
    fetchUsers(keyword.trim());
  };

  // 输入框按下回车键时搜索
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // 格式化日期显示
  const formatDate = (value: string | null) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString("zh-CN", { hour12: false });
  };

  return (
    <main className="min-h-screen p-6 sm:p-10">
      <div className="mx-auto max-w-4xl">
        {/* 顶部标题 */}
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">用户列表</h1>
          <p className="mt-1 text-sm text-slate-500">
            输入关键词可按姓名或邮箱检索，数据来自 SQL Server。
          </p>
        </header>

        {/* 搜索区域 */}
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入姓名或邮箱进行搜索"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "搜索中" : "搜索"}
          </button>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            出错了：{error}
          </div>
        )}

        {/* 用户表格 */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Id</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">CreatedAt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                // 加载中
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    加载中…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                // 无数据
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    暂无数据
                  </td>
                </tr>
              ) : (
                // 数据行
                users.map((user) => (
                  <tr key={user.Id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-700">{user.Id}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {user.Name ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {user.Email ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatDate(user.CreatedAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 统计信息 */}
        {!loading && !error && (
          <p className="mt-3 text-right text-xs text-slate-400">
            共 {users.length} 条记录
          </p>
        )}
      </div>
    </main>
  );
}
