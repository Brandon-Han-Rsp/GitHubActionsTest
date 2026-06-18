import { NextResponse } from "next/server";
import { getPool, sql } from "@/lib/db";

// 强制使用 Node.js 运行时（mssql 依赖 Node.js 原生模块）
// 并禁用静态缓存，确保每次请求都查询最新数据
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/users
 * 查询用户列表，支持按关键词模糊搜索。
 *
 * 查询参数：
 *   - search: 可选，对 Name 和 Email 进行模糊匹配
 *
 * 返回：
 *   - 成功：{ data: User[], count: number }
 *   - 失败：{ error: string } + 对应的 HTTP 状态码
 */
export async function GET(request: Request) {
  try {
    // 1. 解析查询参数 ?search=xxx
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() ?? "";

    // 2. 获取连接池并创建请求对象
    const pool = await getPool();
    const dbRequest = pool.request();

    // 3. 拼接 SQL 语句，使用参数化查询 @search 防止 SQL 注入
    let query = `
      SELECT Id, Name, Email, CreatedAt
      FROM dbo.Users
    `;

    if (search) {
      // 有关键词时追加 WHERE 条件
      // % 为通配符，配合 LIKE 实现模糊匹配
      query += ` WHERE Name LIKE @search OR Email LIKE @search`;
      dbRequest.input("search", sql.NVarChar, `%${search}%`);
    }

    query += ` ORDER BY Id DESC`;

    // 4. 执行查询
    const result = await dbRequest.query(query);

    // 5. 返回 JSON
    return NextResponse.json({
      data: result.recordset,
      count: result.recordset.length,
    });
  } catch (error) {
    // 发生异常时记录日志并返回 500
    console.error("[GET /api/users] 查询用户失败:", error);
    const message =
      error instanceof Error ? error.message : "未知的服务器错误";
    return NextResponse.json(
      { error: `查询用户失败: ${message}` },
      { status: 500 }
    );
  }
}
