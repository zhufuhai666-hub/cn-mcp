// 极简内存缓存：减少对上游免费接口的重复调用，避免触发频率限制

const store = new Map<string, { value: unknown; expireAt: number }>();

export async function cached<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && hit.expireAt > Date.now()) return hit.value as T;

  const value = await loader();
  store.set(key, { value, expireAt: Date.now() + ttlMs });
  return value;
}
