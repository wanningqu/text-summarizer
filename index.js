import "dotenv/config";
import fs from "node:fs";
import OpenAI from "openai";

const SYSTEM_PROMPT =
  "你是一个专业的学术助手。请阅读以下文本，提取核心观点、使用的技术方法、以及最终结论，用 Markdown 格式输出。";

const CHUNK_SIZE = 2500; // 每块约 2500 字符
const SPLIT_THRESHOLD = 3000; // 超过 3000 字符才分块

const HELP_TEXT = `长文本智能摘要工具

用法
  node index.js <文件路径>

说明
  读取本地文本文件，调用 DeepSeek API 生成 Markdown 摘要。
  超过 ${SPLIT_THRESHOLD} 字符的长文本会自动分块（每块约 ${CHUNK_SIZE} 字符）逐段处理，
  最终结果合并保存为 result_summary.md。

选项
  -h, --help    显示本帮助信息

示例
  node index.js example.txt
  node index.js "C:\\Users\\me\\论文.txt"
`;

// 初始化 OpenAI 客户端（DeepSeek 兼容 OpenAI 接口）
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.deepseek.com",
});

/**
 * 将长文本按段落 / 句子切分为若干块，尽量避免截断句子。
 * @param {string} text 原始文本
 * @param {number} maxLen 每块最大字符数
 * @returns {string[]} 分块后的字符串数组
 */
function splitText(text, maxLen = CHUNK_SIZE) {
  if (text.length <= maxLen) return [text];

  const chunks = [];
  const paragraphs = text
    .split(/\n+/)
    .filter((p) => p.trim().length > 0);

  let current = "";
  for (const para of paragraphs) {
    // 单个段落本身就超长：按句子进一步切分
    if (para.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      const sentences = para.split(/(?<=[。！？.!?])/);
      for (const sent of sentences) {
        if (current && current.length + sent.length > maxLen) {
          chunks.push(current);
          current = "";
        }
        current += sent;
      }
    } else {
      // 正常段落：累加，超出则先保存当前块
      if (current && current.length + para.length > maxLen) {
        chunks.push(current);
        current = "";
      }
      current += (current ? "\n\n" : "") + para;
    }
  }
  if (current) chunks.push(current);

  return chunks;
}

async function main() {
  const filePath = process.argv[2];

  // 1. 处理帮助参数
  if (filePath === "--help" || filePath === "-h" || filePath === "help") {
    console.log(HELP_TEXT);
    process.exit(0);
  }

  // 2. 校验命令行参数
  if (!filePath) {
    console.error("❌ 请提供一个文本文件路径。");
    console.error("用法：node index.js <文件路径>");
    console.error("提示：输入 node index.js --help 查看完整帮助。");
    process.exit(1);
  }

  // 2. 校验 API Key
  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ 未检测到 OPENAI_API_KEY，请先配置 .env 文件。");
    console.error("参考：cp .env.example .env 然后填入你的 Key。");
    process.exit(1);
  }

  // 3. 读取文件
  let text;
  try {
    text = fs.readFileSync(filePath, "utf-8");
  } catch (err) {
    console.error(`❌ 无法读取文件：${filePath}`);
    console.error(err.message);
    process.exit(1);
  }

  // 4. 校验内容非空
  if (!text.trim()) {
    console.error("❌ 文件内容为空，无需摘要。");
    process.exit(1);
  }

  // 5. 长文本分块
  const chunks =
    text.length > SPLIT_THRESHOLD ? splitText(text, CHUNK_SIZE) : [text];
  const total = chunks.length;
  console.log(`📄 文件总长度 ${text.length} 字符，切分为 ${total} 块。`);

  // 6. 循环逐块请求摘要
  const summaries = [];
  for (let i = 0; i < total; i++) {
    console.log(`正在处理第 ${i + 1}/${total} 块...`);

    try {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: chunks[i] },
        ],
      });
      summaries.push(completion.choices[0].message.content);
    } catch (err) {
      console.error(`❌ 处理第 ${i + 1}/${total} 块时出错：${err.message}`);
      throw err;
    }
  }

  // 7. 汇总结果并写入文件
  const merged = summaries.join("\n\n---\n\n");
  fs.writeFileSync("./result_summary.md", merged, "utf-8");

  console.log("✅ 摘要完成，已保存至 result_summary.md");
}

main().catch((err) => {
  console.error("❌ 程序异常退出：", err.message);
  process.exit(1);
});
