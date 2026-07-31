export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export const imageUrl = (filename) => {
  if (!filename) return `${process.env.PUBLIC_URL}/logo-img.jpg`;
  if (filename.startsWith("http")) return filename;
  return `${API_URL}/images/${filename}`;
};

export async function api(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  let data = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
  }

  return data;
}
