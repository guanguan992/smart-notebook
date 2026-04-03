# 智能记事本

AI 辅助记录工具 · 三页式设计 · 云端存储 · 手机即用

## 功能

- 📝 感想 / 记事 / 备忘 三标签分类
- 🎤 语音输入（浏览器原生）
- ✨ AI 自动生成标题和总结（通义千问）
- 🔴 重要信息自动识别
- 📊 标签分布图谱 + AI 数据洞察
- 📱 移动端优先设计
- ☁️ 云端存储（多设备同步）
- ⚡ 无需登录，打开即用

## 技术栈

- Next.js 14 (App Router)
- Tailwind CSS
- Supabase（可选，云端存储）
- 阿里云 DashScope（AI 总结）

## 部署到 Vercel（免费，5 分钟）

### 第一步：上传到 GitHub

1. 打开 [github.com](https://github.com)，登录账号
2. 点击右上角 **+** → **New repository**
3. 仓库名填写 `smart-notebook`，选择 **Private**，点击 **Create repository**
4. 上传本目录所有文件（拖拽即可）

### 第二步：部署到 Vercel

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 账号登录
2. 点击 **Add New...** → **Project**
3. 找到 `smart-notebook` 仓库，点击 **Import**
4. 在 **Environment Variables** 添加一个变量：
   - Name: `DASHSCOPE_API_KEY`
   - Value: 你的阿里云 API Key（从 [dashscope.aliyun.com](https://dashscope.aliyun.com) 获取）
5. 点击 **Deploy**

### 第三步：完成！

Vercel 会自动构建并分配一个地址，比如：
`https://smart-notebook.vercel.app`

手机浏览器打开这个地址即可使用，**不需要开电脑**。

## 可选：启用 Supabase 云端存储

默认使用内存存储（重启数据会丢失）。如需永久保存：

1. 注册 [supabase.com](https://supabase.com)，新建项目
2. 在 SQL Editor 中运行：
```sql
create table notes (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  raw_text text not null,
  title text not null,
  summary text not null,
  category text default 'normal',
  tag text not null,
  completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table notes enable row level security;

create policy "Users can manage own notes"
  on notes for all using (user_id = current_user_id());
```
3. 在 Vercel 环境变量中添加：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 开发

```bash
npm install
npm run dev
```

打开 http://localhost:3000

## API Key 获取

注册 [阿里云 DashScope](https://dashscope.aliyun.com)，新用户送 100 万 tokens 免费额度。
