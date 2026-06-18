import sql from "mssql";

/**
 * SQL Server 连接配置
 * 用户名、密码、服务器、数据库等敏感信息从环境变量读取。
 * 本地开发请在项目根目录的 .env.local 中配置。
 */
const config: sql.config = {
  user: process.env.DB_USER, // SQL 登录用户名
  password: process.env.DB_PASSWORD, // SQL 登录密码
  server: process.env.DB_SERVER || "localhost", // 服务器地址
  database: process.env.DB_DATABASE || "MyAppDb", // 数据库名
  port: Number(process.env.DB_PORT) || 1433, // 端口，SQL Server 默认 1433
  pool: {
    max: 10, // 连接池最大连接数
    min: 0, // 连接池最小连接数
    idleTimeoutMillis: 30000, // 空闲连接超时时间
  },
  options: {
    encrypt: true, // 启用加密
    trustServerCertificate: false, // 信任服务器证书（本地开发使用）
  },
};

/**
 * 全局缓存连接池的 Promise。
 *
 * Next.js 开发环境下代码热更新（HMR）会反复执行模块，
 * 如果每次都新建连接池会导致连接氄漏。
 * 使用 globalThis 缓存可以在热更新期间复用同一个连接池。
 */
declare global {
  // eslint-disable-next-line no-var
  var _mssqlPool: Promise<sql.ConnectionPool> | undefined;
}

/**
 * 获取（或创建）全局单例连接池。
 * 首次调用时创建并连接，后续调用复用已有连接池。
 */
export function getPool(): Promise<sql.ConnectionPool> {
  if (!global._mssqlPool) {
    const pool = new sql.ConnectionPool(config);

    // 监听连接池错误，出错时清空缓存以便下次重连
    pool.on("error", (err) => {
      console.error("[mssql] 连接池发生错误:", err);
      global._mssqlPool = undefined;
    });

    global._mssqlPool = pool.connect().catch((err) => {
      // 连接失败时清空缓存，避免缓存被拒绝的 Promise
      global._mssqlPool = undefined;
      throw err;
    });
  }

  return global._mssqlPool;
}

// 导出 sql 对象供调用方使用参数类型（如 sql.NVarChar）
export { sql };
