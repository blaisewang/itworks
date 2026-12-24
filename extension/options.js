import { getHosts, parseHost, toMatchPattern } from './hosts.js';

// Offered on this page, but not active until the user adds them.
const SUGGESTED_HOSTS = ['*.baidu.com'];

const t = chrome.i18n.getMessage;
const form = document.querySelector('#form');
const input = document.querySelector('#host');
const error = document.querySelector('#error');
const list = document.querySelector('#list');
const empty = document.querySelector('#empty');
const suggested = document.querySelector('#suggested');
const suggestions = document.querySelector('#suggestions');

for (const node of document.querySelectorAll('[data-i18n]')) {
  node.textContent = t(node.dataset.i18n);
}

const originsOf = (host) => ({ origins: [toMatchPattern(host)] });

function createButton(label, host, onClick) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = label;
  node.setAttribute('aria-label', `${label} ${host}`);
  node.addEventListener('click', onClick);
  return node;
}

function createItem(host, ...controls) {
  const item = document.createElement('li');
  const name = document.createElement('span');
  name.className = 'host';
  name.textContent = host;
  item.append(name, ...controls);
  return item;
}

async function renderHost(host) {
  const controls = [createButton(t('remove'), host, () => removeHost(host))];

  // Site access can be revoked in Chrome's own settings at any time.
  if (!(await chrome.permissions.contains(originsOf(host)))) {
    const note = document.createElement('span');
    note.className = 'note';
    note.textContent = t('needsAccess');
    controls.unshift(
      note,
      createButton(t('grant'), host, () => chrome.permissions.request(originsOf(host))),
    );
  }
  return createItem(host, ...controls);
}

const renderSuggestion = (host) =>
  createItem(host, createButton(t('add'), host, () => addHost(host)));

async function render() {
  const hosts = await getHosts();
  list.replaceChildren(...(await Promise.all(hosts.map(renderHost))));
  empty.hidden = hosts.length > 0;

  const unused = SUGGESTED_HOSTS.filter((host) => !hosts.includes(host));
  suggestions.replaceChildren(...unused.map(renderSuggestion));
  suggested.hidden = unused.length === 0;
}

async function addHost(host) {
  error.textContent = '';

  // Must be the first async call: Chrome only allows it during a user gesture.
  if (!(await chrome.permissions.request(originsOf(host)))) {
    error.textContent = t('accessDenied', host);
    return;
  }

  const hosts = await getHosts();
  if (!hosts.includes(host)) {
    await chrome.storage.local.set({ hosts: [...hosts, host] });
  }
  input.value = '';
  input.focus();
}

async function removeHost(host) {
  const hosts = await getHosts();
  await chrome.storage.local.set({ hosts: hosts.filter((other) => other !== host) });
  await chrome.permissions.remove(originsOf(host));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const host = parseHost(input.value);
  if (host) addHost(host);
  else error.textContent = t('invalidHost');
});

chrome.storage.local.onChanged.addListener(render);
chrome.permissions.onAdded.addListener(render);
chrome.permissions.onRemoved.addListener(render);
render();
