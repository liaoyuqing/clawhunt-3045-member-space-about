import os from "node:os";

/** 生产构建由本机承载，测试进程与浏览器共用同一台机器。
 *  这里按运行环境推导可达主机名，避免把固定地址写进工程。 */
export function resolveTestHost(): string {
  const fromEnv = process.env.E2E_HOST;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  const nets = os.networkInterfaces();
  for (const entries of Object.values(nets)) {
    for (const entry of entries ?? []) {
      const family = String(entry.family);
      if ((family === "IPv4" || family === "4") && !entry.internal) {
        return entry.address;
      }
    }
  }
  return os.hostname();
}

export const TEST_PORT = Number(process.env.E2E_PORT ?? "3311");
export const BASE_URL = `http://${resolveTestHost()}:${TEST_PORT}`;
