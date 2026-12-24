// Turns user input ("www.example.com", "*.example.com", or a pasted URL) into a
// canonical host entry. Returns null when the input is not usable.
export function parseHost(input) {
  let text = input.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
  const wildcard = text.startsWith('*.');
  if (wildcard) text = text.slice(2);

  let host;
  try {
    host = new URL(`http://${text}`).hostname.replace(/\.$/, '');
  } catch {
    return null;
  }
  // URL percent-encodes characters like spaces and "*" instead of rejecting them.
  if (!/^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/.test(host)) return null;

  // "*.com" would take over a whole TLD, and "*.1.2.3.4" means nothing.
  if (wildcard && (!host.includes('.') || /^[\d.]+$/.test(host))) return null;

  return wildcard ? `*.${host}` : host;
}

// In Chrome match patterns "*.example.com" covers example.com itself and every subdomain.
export const toMatchPattern = (host) => `*://${host}/*`;

export async function getHosts() {
  const { hosts = [] } = await chrome.storage.local.get('hosts');
  return hosts;
}
