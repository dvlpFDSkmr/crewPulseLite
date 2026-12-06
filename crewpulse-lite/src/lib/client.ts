// One function for every API call from the browser.
export async function api(url: string, method = "GET", body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined, // GET has no body
  });

  const data = await res.json();

  // If the server said no, throw an Error with the server's "error" text
  if (!res.ok) throw new Error(data.error || "Something went wrong");

  return data;
}