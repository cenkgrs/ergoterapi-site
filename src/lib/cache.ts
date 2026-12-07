/*
 * Render edilmiş HTML için bellek içi önbellek. İçerik panelden kaydedildiğinde
 * tamamen temizlenir; böylece ziyaretçiler milisaniyeler içinde yanıt alır.
 */
type Entry = { body: string; status: number; headers: [string, string][] };
const store = new Map<string, Entry>();
const MAX = 500;

export const getCached = (key: string) => store.get(key);
export function setCached(key: string, e: Entry) {
  if (store.size >= MAX) store.delete(store.keys().next().value!);
  store.set(key, e);
}
export function invalidateCache() {
  store.clear();
}
