import { getHosts, toMatchPattern } from './hosts.js';

const SCRIPT_ID = 'it-works';
const PROBE_TIMEOUT_MS = 10_000;

async function syncContentScript() {
  const matches = (await getHosts()).map(toMatchPattern);
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [SCRIPT_ID] });
  if (registered.length) {
    await chrome.scripting.unregisterContentScripts({ ids: [SCRIPT_ID] });
  }
  if (matches.length) {
    await chrome.scripting.registerContentScripts([
      {
        id: SCRIPT_ID,
        matches,
        js: ['content.js'],
        css: ['content.css'],
        runAt: 'document_start',
      },
    ]);
  }
}

// Run one sync at a time so quick successive edits can't register the ID twice.
let queue = Promise.resolve();
const queueSync = () => {
  queue = queue.then(syncContentScript).catch(console.error);
};

// Chrome drops dynamically registered scripts when the extension is updated.
chrome.runtime.onInstalled.addListener(queueSync);
chrome.storage.local.onChanged.addListener(queueSync);
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

// A request from here bypasses the site's own service worker and the HTTP
// cache, so any response proves that the server was reached.
async function probe(pageUrl) {
  try {
    const response = await fetch(new URL('/', pageUrl), {
      method: 'HEAD',
      cache: 'no-store',
      credentials: 'omit',
      // Following a redirect to a host without permission would fail on CORS.
      redirect: 'manual',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    return { reachable: true, status: response.status };
  } catch {
    return { reachable: false };
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message !== 'probe') return;
  probe(sender.url).then(sendResponse);
  return true;
});
