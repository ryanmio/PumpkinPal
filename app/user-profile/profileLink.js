// This preference is a public link only, never a BigPumpkins login.
export function profileLink(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value.trim());
    const validHost = ['bigpumpkins.com', 'www.bigpumpkins.com'].includes(url.hostname);
    if (!validHost || url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    if ([...url.searchParams.keys()].some(key => /pass(word)?|token|session|secret/i.test(key))) return '';
    return url.href;
  } catch {
    return '';
  }
}
