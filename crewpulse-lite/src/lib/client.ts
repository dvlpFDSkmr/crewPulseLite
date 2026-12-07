// Browser helper api(url, method, body) around fetch.
export async function api(url: string, method = "GET", body?: object) {
  const res = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) throw new Error("Request failed (" + res.status + ")");
  return res.json();
}