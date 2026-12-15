import fs from 'node:fs'; import YAML from 'yaml';
const STUB = {
  games: `# تصاویر این بازی (همه اختیاری). نمونه‌ها:
# cover: { src: cover.webp, alt: "توضیح تصویر" }        # فایل داخل پوشهٔ media/ همین بازی؛ پیش‌فرض = اولین images
# images:                                              # گالری «تصاویر واقعی از اجرا»
#   - { src: "https://example.com/a.jpg", alt: "…", by: "نام منبع", by_url: "https://example.com/صفحه" }   # URL بیرونی ⇒ by و by_url اجباری
#   - { src: photo2.webp }                              # فایل محلی ⇒ منبع اختیاری
# steps: [ { src: step1.webp }, null, { src: "https://…", by: "…", by_url: "https://…" } ]   # به‌ترتیب گام‌ها؛ null = صحنهٔ پیش‌فرض
`,
  articles: `# تصویر شاخص مقاله (اختیاری): کارت، بالای مقاله و og:image. نمونه:
# cover: { src: cover.webp, alt: "توضیح تصویر" }        # فایل داخل پوشهٔ media/ همین مقاله، یا URL بیرونی با by و by_url
`,
};
export const mediaPath = (kind, id) => `data/${kind}/${id}/media.yaml`;
export function writeMedia(kind, id, obj) {
  const hdr = '# تصاویر این بازی؛ منبع هر تصویر زیرش نمایش داده می‌شود. cover اختیاری (پیش‌فرض = اولین images)؛ steps به‌ترتیب گام‌ها.\n';
  fs.writeFileSync(mediaPath(kind, id), obj && Object.keys(obj).length ? hdr + YAML.stringify(obj, { lineWidth: 0 }) : STUB[kind]);
}
