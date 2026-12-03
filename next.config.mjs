/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // isomorphic-dompurify 依赖 jsdom，运行时需要按真实文件路径加载其默认样式表，
    // 交给 Node 运行时解析，避免被 webpack 打包后路径失真。
    serverComponentsExternalPackages: ["isomorphic-dompurify"],
  },
};

export default nextConfig;
