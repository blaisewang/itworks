(() => {
  // Runs before the page has built any DOM. The server has already answered,
  // otherwise Chrome would be showing its own error page.
  const element = (tag, text = '') => {
    const node = document.createElementNS('http://www.w3.org/1999/xhtml', tag);
    node.textContent = text;
    return node;
  };

  const root = element('html');
  const head = element('head');
  const body = element('body');
  const title = element('title');
  const policy = element('meta');
  const heading = element('h1');
  const detail = element('p');
  // The parser keeps filling the detached original tree. Scripts in there never
  // run, and this policy also stops inline event handlers, images and media.
  policy.setAttribute('http-equiv', 'Content-Security-Policy');
  policy.setAttribute('content', "default-src 'none'");
  head.append(policy, title);
  body.append(heading, detail);
  root.append(head, body);
  document.documentElement?.remove();
  document.append(root);

  // Cancels leftovers such as a "Refresh" header. Stopping any earlier aborts the
  // parser, and Chrome then never paints the page.
  document.addEventListener('DOMContentLoaded', () => window.stop());

  const show = (headingText, detailText) => {
    title.textContent = heading.textContent = headingText;
    detail.textContent = detailText;
  };
  const showReachable = (status) =>
    show('It works!', [location.host, status && `HTTP ${status}`].filter(Boolean).join(' · '));

  // Going back to this page must check again instead of showing an old result.
  addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload();
  });

  const [navigation] = performance.getEntriesByType('navigation');
  const fromNetwork =
    navigation?.responseStatus > 0 &&
    navigation.workerStart === 0 &&
    navigation.deliveryType !== 'cache';

  if (fromNetwork) {
    showReachable(navigation.responseStatus);
    return;
  }

  // The page came from a cache or the site's service worker, which also works
  // offline, so ask the server directly.
  show(chrome.i18n.getMessage('checking'), location.host);
  chrome.runtime.sendMessage('probe').then(({ reachable, status }) => {
    if (reachable) showReachable(status);
    else show(chrome.i18n.getMessage('unreachable'), chrome.i18n.getMessage('unreachableDetail', location.host));
  });
})();
