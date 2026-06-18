const API_URL = import.meta.env.VITE_API_URL || "/api";
const ASSET_BASE_URL = API_URL.startsWith("http")
  ? API_URL.replace(/\/api\/?$/, "")
  : "";

async function requestJson(endpoint, options = {}) {
  const { headers: optionHeaders, ...restOptions } = options;

  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(optionHeaders || {}),
    },
    ...restOptions,
  });

  const contentType = response.headers.get("content-type") || "";
  let data = null;

  if (contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok || data?.status === false) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export default API_URL;
export function getUploadUrl(filename) {
  if (!filename) return "";
  if (/^https?:\/\//i.test(filename) || /^data:/i.test(filename)) {
    return filename;
  }

  const cleanName = String(filename).replace(/^\/+/, "");
  if (cleanName.startsWith("uploads/")) {
    return `${ASSET_BASE_URL}/${cleanName}`;
  }

  return `${ASSET_BASE_URL}/uploads/${cleanName}`;
}

export { requestJson };
