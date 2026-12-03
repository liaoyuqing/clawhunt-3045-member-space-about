import type { Config } from "dompurify";

/** 品牌故事富文本的白名单：只保留排版类标签，图片、表单、脚本类一律不进 DOM。
 *  接口侧已经做过第一轮清洗，这里是前端本轮的第二轮（构建期与浏览器端共用同一份配置）。 */
export const SANITIZE_OPTIONS: Config = {
  ALLOWED_TAGS: [
    "p", "h2", "h3", "h4", "strong", "em", "b", "i",
    "ul", "ol", "li", "blockquote", "br", "a", "span", "figure", "figcaption",
  ],
  ALLOWED_ATTR: ["href", "title", "target", "rel", "class"],
  ALLOW_DATA_ATTR: false,
  FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "input", "img", "svg", "math"],
  FORBID_ATTR: ["onerror", "onload", "onclick", "onfocus", "onmouseover", "style", "srcset"],
  ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|\/(?!\/)|#)/i,
  /* 收紧 URI 正则后，非 URI 属性的取值（如 target="_blank"）同样会过这道正则，
     "_blank" 不匹配就会被丢；声明 target 不是 URI 属性，保住它，后面的钩子才能补 rel。 */
  ADD_URI_SAFE_ATTR: ["target"],
  KEEP_CONTENT: true,
};

/** 允许出现在品牌故事里的链接协议（供测试与文档引用）。 */
export const ALLOWED_LINK_PROTOCOLS = ["https:", "mailto:", "tel:"] as const;
