export function buildQueryString(
  params: Record<string, string | number | undefined>
): string {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== ""
  );
  if (!entries.length) return "";
  return (
    "?" +
    entries
      .map(([key, value]) => `${key}=${encodeURIComponent(value!)}`)
      .join("&")
  );
}

export function mergeCursorPage<T>(
  cursor: string | undefined,
  currentData: T[],
  newData: T[]
): T[] {
  return cursor ? [...currentData, ...newData] : newData;
}
