import DOMPurify from "isomorphic-dompurify";
import { SANITIZE_OPTIONS } from "./sanitize-config";

/** 构建期（Node）清洗：App Router 在 next build 时预渲染 /about，
 *  这一步保证静态 HTML 与 RSC 载荷里都不含脚本类节点。 */
export function sanitizeRichText(html: string): string {
  return String(DOMPurify.sanitize(html, SANITIZE_OPTIONS));
}
