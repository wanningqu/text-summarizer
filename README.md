# Text Summarizer — 长文本智能摘要 CLI 工具

[![CI](https://github.com/wanningqu/text-summarizer/actions/workflows/ci.yml/badge.svg)](https://github.com/wanningqu/text-summarizer/actions/workflows/ci.yml) [![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](#) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

一个基于 Node.js 的命令行工具，调用 **DeepSeek API** 对长文本进行智能摘要。它会自动将超长文本按段落 / 句子切块，逐块请求摘要，最终汇总为一份 Markdown 结果文件。

## 功能特性

- 📄 自动读取本地文本文件
- ✂️ 超长文本智能分块（按段落 / 句子切分，避免截断一句话）
- 🤖 调用 DeepSeek 大模型逐块提取核心观点、技术方法、结论
- 📝 汇总输出为 `result_summary.md`

## 安装依赖

```bash
npm install
```

## 配置 API Key

1. 复制环境变量模板：

   ```bash
   cp .env.example .env
   ```

2. 编辑 `.env`，把示例内容替换成你自己的 Key：

   ```
   OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
   ```

> Key 从 [DeepSeek 开放平台](https://platform.deepseek.com/) 获取。

## 运行

```bash
node index.js 你的文件.txt
```

例如：

```bash
node index.js ./example.txt
```

运行成功后，会在当前目录生成 `result_summary.md`，终端打印：

```
✅ 摘要完成，已保存至 result_summary.md
```

## 目录结构

```
text-summarizer/
├── index.js          # 核心逻辑
├── package.json      # 项目配置与依赖
├── .env.example      # 环境变量模板
├── .gitignore        # Git 忽略规则
└── README.md         # 本文档
```
