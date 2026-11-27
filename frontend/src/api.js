export async function apiRequest(url, options) {
  const response = await fetch(url, options);
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error || 'The request could not be completed');
  }
  return body;
}
