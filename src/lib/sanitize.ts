import DOMPurify from "isomorphic-dompurify";
import { SANITIZE_OPTIONS } from "./sanitize-config";
import { guardOutboundLinks } from "./sanitize-hook";

let hookReady = false;

/** 构建期（Node）清洗：next build 预渲染 /about 时就把富文本洗干净，
 *  服务端初始 HTML 因此一开始就是净化后的版本，不再靠浏览器端替换。 */
export function sanitizeRichText(html: string): string {
  if (!hookReady) {
    DOMPurify.addHook("afterSanitizeAttributes", guardOutboundLinks);
    hookReady = true;
  }
  return String(DOMPurify.sanitize(html, SANITIZE_OPTIONS));
}
