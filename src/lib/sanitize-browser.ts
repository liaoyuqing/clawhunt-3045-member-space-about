import createDOMPurify from "dompurify";
import { SANITIZE_OPTIONS } from "./sanitize-config";

/** 浏览器端第二次清洗：dompurify 随应用本地打包，运行时不请求任何外部脚本。 */
export function sanitizeInBrowser(html: string): string {
  if (typeof window === "undefined") return html;
  return String(createDOMPurify(window).sanitize(html, SANITIZE_OPTIONS));
}
