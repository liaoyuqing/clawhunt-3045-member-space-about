import createDOMPurify from "dompurify";
import { SANITIZE_OPTIONS } from "./sanitize-config";
import { guardOutboundLinks } from "./sanitize-hook";

/** 浏览器端同态清洗：输入已是服务端净化后的 HTML，再洗一遍结果一致（幂等），
 *  因此可以在渲染期直接调用，不放进 effect 做挂载后替换。 */
export function sanitizeInBrowser(html: string): string {
  if (typeof window === "undefined") return html;
  const purifier = createDOMPurify(window);
  purifier.addHook("afterSanitizeAttributes", guardOutboundLinks);
  return String(purifier.sanitize(html, SANITIZE_OPTIONS));
}
