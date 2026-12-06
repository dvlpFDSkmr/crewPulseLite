// Browser se har API call ke liye ek function
export async function api<T = unknown>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  // HTML ya khaali reply aaye to bhi crash nahi hoga
  const text = await res.text();
  let data: { error?: string } = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    // JSON nahi tha
  }

  if (!res.ok) throw new Error(data.error || "Request failed (" + res.status + ")");
  return data as T;
}