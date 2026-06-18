# 用户查询系统（Next.js + Node.js + SQL Server）

一个基于 **Next.js（App Router）+ TypeScript** 的用户查询示例项目，前端展示用户列表，后端通过 API 使用 `mssql` 连接并查询 **SQL Server** 数据库。

## ✨ 功能特性

- 🔍 **用户搜索**：按 `Name` 或 `Email` 进行模糊查询，**采用参数化查询防止 SQL 注入**
- 📋 **用户列表**：展示 `Id`、`Name`、`Email`、`CreatedAt` 字段
- ⏳ **加载状态**：查询过程中显示加载提示
- ⚠️ **错误提示**：接口出错时展示友好的错误信息
- 🔌 **连接池**：基于 `mssql` connection pool，避免重复创建连接
- 🛡️ **安全防护**：参数化查询，敏感配置通过环境变量管理
- 🎨 **Tailwind CSS**：简洁现代的界面样式

## 🧰 技术栈

| 分类     | 技术                          |
| -------- | ----------------------------- |
| 前端     | Next.js 15（App Router）      |
| 语言     | TypeScript                    |
| 运行环境 | Node.js                       |
| 数据库   | SQL Server（`mssql` 驱动）    |
| 样式     | Tailwind CSS                  |

## 📁 项目结构

```
.
├── app/
│   ├── api/
│   │   └── users/
│   │       └── route.ts        # 用户 API（GET /api/users，支持查询 + 模糊搜索）
│   ├── globals.css             # 全局样式（Tailwind 引入）
│   ├── layout.tsx              # 根布局
│   └── page.tsx                # 首页（用户列表 + 搜索框）
├── lib/
│   └── db.ts                   # SQL Server 连接池与配置
├── .env.local                  # 环境变量（含敏感信息，不要提交到 git 仓库）
├── .env.local.example          # 环境变量示例
├── .gitignore
├── next.config.mjs             # Next.js 配置
├── next-env.d.ts
├── package.json
├── postcss.config.mjs          # PostCSS 配置
├── tailwind.config.ts          # Tailwind 配置
├── tsconfig.json               # TypeScript 配置
└── README.md
```

## 🗄️ 数据库准备

在数据库中创建用户表（默认数据库为 `MyAppDb`，使用 `dbo` schema）：

```sql
CREATE TABLE Users (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100),
    Email NVARCHAR(100),
    CreatedAt DATETIME DEFAULT GETDATE()
);
```

> 可插入一些示例数据：
>
> ```sql
> INSERT INTO Users (Name, Email) VALUES
> (N'张三', N'zhangsan@example.com'),
> (N'李四', N'lisi@example.com'),
> (N'王五', N'wangwu@example.com');
> ```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制示例文件并填写实际的数据库连接信息：

```bash
# Windows PowerShell
Copy-Item .env.local.example .env.local
```

编辑 `.env.local`：

```env
DB_USER=myapp_user
DB_PASSWORD=MyApp_123456!
DB_SERVER=localhost
DB_PORT=1433
DB_DATABASE=MyAppDb
```

| 变量          | 说明                              |
| ------------- | --------------------------------- |
| `DB_USER`     | SQL Server 登录用户名             |
| `DB_PASSWORD` | SQL Server 登录密码               |
| `DB_SERVER`   | 服务器地址（默认 `localhost`）    |
| `DB_PORT`     | 端口（默认 `1433`）               |
| `DB_DATABASE` | 数据库名（`MyAppDb`）             |

### 3. 启动开发服务器

```bash
npm run dev
```

### 4. 访问

在浏览器中打开：

```
http://localhost:3000
```

## 🔌 API 说明

### `GET /api/users`

查询用户列表，支持按关键词模糊搜索。

**查询参数**

| 参数     | 类型   | 必填 | 说明                          |
| -------- | ------ | ---- | ----------------------------- |
| `search` | string | 否   | 对 `Name` 或 `Email` 模糊匹配 |

**请求示例**

```bash
# 查询全部
curl http://localhost:3000/api/users

# 按关键词搜索
curl "http://localhost:3000/api/users?search=张"
```

**成功响应**（`200`）

```json
{
  "data": [
    {
      "Id": 1,
      "Name": "张三",
      "Email": "zhangsan@example.com",
      "CreatedAt": "2024-01-01T08:00:00.000Z"
    }
  ],
  "count": 1
}
```

**错误响应**（`500`）

```json
{
  "error": "查询用户失败: <错误信息>"
}
```

## 🛠️ 常见问题

1. **登录失败 / `Login failed`**
   - 检查 `.env.local` 中的用户名和密码是否正确
   - 确认 SQL Server 已启用 **SQL Server 身份验证（混合模式）**

2. **`Failed to connect ... port 1433`**
   - 确认 SQL Server 服务已启动
   - 在 **SQL Server Configuration Manager** 中启用 **TCP/IP** 协议，并确认监听 1433 端口

3. **加密相关错误**
   - 本地开发已设置 `encrypt: true` 与 `trustServerCertificate: true`，生产环境请使用受信任证书

4. **`node`/`npm` 命令不存在**
   - 确认 Node.js 已正确安装并加入 PATH（本项目基于 Node v24、npm v11 测试）

## 📜 可用脚本

| 命令            | 说明                     |
| --------------- | ------------------------ |
| `npm run dev`   | 启动开发服务器           |
| `npm run build` | 构建生产版本             |
| `npm run start` | 启动生产服务器（需先构建）|
