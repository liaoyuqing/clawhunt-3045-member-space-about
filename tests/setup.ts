import "@testing-library/jest-dom/vitest";

// jsdom 未实现 scrollIntoView，Timeline 在聚焦时会调用它。
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}
