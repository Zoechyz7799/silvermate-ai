import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const forbidden = [
  0x4e2a, 0x56fd, 0x8fd9, 0x8bf4, 0x4e3a, 0x65f6, 0x5bf9, 0x8fc7, 0x8fd8, 0x53d1,
  0x7ecf, 0x52a8, 0x5934, 0x4e3e, 0x53cc, 0x8282, 0x5e94, 0x73b0, 0x4f1a, 0x6765,
  0x5f00, 0x5173, 0x95e8, 0x4f53, 0x6c14, 0x957f, 0x4e1c, 0x7535, 0x8f66, 0x9a6c,
  0x4e66, 0x8ba9, 0x7ed9, 0x540e, 0x4ece, 0x6837, 0x8fdb, 0x79cd, 0x7ebf, 0x4ea7,
  0x4e1a, 0x95ee, 0x65e0, 0x4e0e, 0x4e07, 0x5e7f, 0x4e49, 0x4e60, 0x9875, 0x9f99,
  0x7231, 0x4eb2, 0x6b22, 0x56ed, 0x5386, 0x542c, 0x8bf7, 0x8c22, 0x996e, 0x7ec3,
  0x5f2f, 0x8fb9, 0x51c6, 0x6807, 0x8bb8, 0x8bbe, 0x5907, 0x7f51, 0x8f6f, 0x89c6,
  0x9891, 0x955c, 0x673a, 0x8bc6, 0x522b, 0x51fb, 0x590d, 0x6742, 0x9009, 0x5355,
  0x70b9, 0x8ba4, 0x6761, 0x5b9e, 0x9645, 0x603b, 0x8f7d,
].map((code) => String.fromCharCode(code));

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name === ".git" || name === "vendor") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (/\.(html|css|js|mjs)$/.test(name)) acc.push(full);
  }
  return acc;
}

const files = walk(root);
for (const file of files) {
  if (file.endsWith(".mjs") && file.includes(`${path.sep}scripts${path.sep}`)) continue;
  if (file.endsWith(".js") || file.endsWith(".mjs")) {
    const checked = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (checked.status !== 0) {
      console.error(checked.stderr || checked.stdout);
      process.exit(checked.status || 1);
    }
  }
  const text = readFileSync(file, "utf8");
  for (const char of forbidden) {
    if (text.includes(char)) {
      console.error(`簡體字「${char}」出現喺 ${path.relative(root, file)}`);
      process.exit(1);
    }
  }
}

const test = spawnSync(process.execPath, ["tests/pose.test.mjs"], { cwd: root, stdio: "inherit" });
if (test.status !== 0) process.exit(test.status || 1);

const html = readFileSync(path.join(root, "index.html"), "utf8");
const speech = readFileSync(path.join(root, "js/speech.js"), "utf8");
const required = [
  "一齊做坐式操",
  "同港仔傾兩句",
  "熊貓圖鑑",
  "提我飲水（30 分鐘）",
  "起身郁下（45 分鐘）",
  "即刻試聽（10 秒 Demo）",
  "畫面只留喺呢部機，唔會上傳亦唔會影相",
  "一鍵開啟本地鏡頭",
  "唔開鏡頭純跟做",
  "./public/panda-coach.png",
  "./public/cards/card1.png",
  "./public/cards/card4.png",
];
for (const item of required) {
  if (!html.includes(item) && !files.some((file) => readFileSync(file, "utf8").includes(item))) {
    console.error(`缺少必要字句：${item}`);
    process.exit(1);
  }
}
if (!speech.includes('utter.rate = 0.85') || !speech.includes('utter.lang = "zh-HK"')) {
  console.error("語音必須固定 zh-HK 同語速 0.85");
  process.exit(1);
}

const dist = path.join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const name of ["index.html", ".nojekyll", "css", "js", "public", "vendor"]) {
  cpSync(path.join(root, name), path.join(dist, name), { recursive: true });
}
console.log("build ok -> dist/");
