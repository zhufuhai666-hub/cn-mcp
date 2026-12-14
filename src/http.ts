// 统一的 HTTP 请求封装：超时、重试、中文错误提示
// 所有外部数据源都走这里，避免单个接口卡死拖垮整个工具

export class HttpError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "HttpError";
  }
}

export interface FetchJsonOptions {
  /** 单次请求超时，默认 8 秒 */
  timeoutMs?: number;
  /** 失败重试次数，默认 1 次（4xx 不重试） */
  retries?: number;
  headers?: Record<string, string>;
}

// 带超时和重试的 GET JSON 请求，返回解析后的对象
export async function fetchJson<T>(url: string, options: FetchJsonOptions = {}): Promise<T> {
  const { timeoutMs = 8_000, retries = 1, headers = {} } = options;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          "User-Agent": "cn-mcp/0.1.0 (+https://github.com/cn-mcp/cn-mcp)",
          Accept: "application/json",
          ...headers,
        },
      });
      if (!res.ok) throw new HttpError(`上游接口返回 HTTP ${res.status}`, res.status);
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
      // 4xx 是参数问题，重试没有意义，直接抛出
      if (err instanceof HttpError && err.status && err.status < 500) break;
      if (attempt < retries) await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
    }
  }

  const msg = lastError instanceof Error ? lastError.message : String(lastError);
  throw new HttpError(`请求失败：${msg}`);
}
