import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "fonts");
fs.mkdirSync(outDir, { recursive: true });

const ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

const zhChars = "立体书快而深主力均衡上下文家族轻量疾速重度深算代码推理百万全景长廊四芒星点亮精装版速度深度兼得平衡之选核心型号步进模型智能引擎一二三零·×—，。：！？（）";
const asciiChars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz·×,.—-:+-/%!()& ";

async function fetchFont(cssUrl, outName) {
  const res = await fetch(cssUrl, { headers: { "User-Agent": ua } });
  if (!res.ok) throw new Error(`${outName} CSS HTTP ${res.status}`);
  const css = await res.text();
  const urls = [...css.matchAll(/url\((https:\/\/[^)]+)\)\s*format\(['"]woff2['"]\)/g)].map((m) => m[1]);
  if (!urls.length) throw new Error(`No woff2 found for ${outName}\n${css}`);
  const fontRes = await fetch(urls[0], { headers: { "User-Agent": ua } });
  if (!fontRes.ok) throw new Error(`${outName} WOFF2 HTTP ${fontRes.status}`);
  const buf = Buffer.from(await fontRes.arrayBuffer());
  fs.writeFileSync(path.join(outDir, outName), buf);
  console.log("Saved", outName, buf.length, "bytes");
}

await fetchFont(
  "https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@900&text=" + encodeURIComponent(zhChars + asciiChars),
  "noto-serif-sc-900.woff2"
);
await fetchFont(
  "https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@700&text=" + encodeURIComponent(zhChars + asciiChars),
  "noto-serif-sc-700.woff2"
);
await fetchFont(
  "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&text=" + encodeURIComponent(asciiChars),
  "space-grotesk-700.woff2"
);
await fetchFont(
  "https://fonts.googleapis.com/css2?family=Special+Elite:wght@400&text=" + encodeURIComponent(asciiChars),
  "special-elite-400.woff2"
);
console.log("All fonts downloaded.");
