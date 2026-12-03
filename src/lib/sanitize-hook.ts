/** 反向标签劫持防护：任何带 target 的链接一律补 rel="noopener noreferrer"。
 *  构建期与浏览器端两份清洗共用同一个钩子，避免只在一侧生效。 */
export function guardOutboundLinks(node: Element): void {
  if (node.tagName !== "A") return;
  if (!node.hasAttribute("target")) return;
  node.setAttribute("rel", "noopener noreferrer");
}
