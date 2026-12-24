# Chrome Web Store listing

The name and short description come from `extension/_locales/en`. Language: English. Suggested category: Workflow & Planning.

## Detailed description

Do you open a site just to check whether your connection works, and then end up staying?

Add that site to the list, for example *.baidu.com. From then on, visiting it shows only an "It works!" page: no content, no feed, just proof that you're online.

How it differs from a regular site blocker: blockers usually stop the request before it is sent, so a blocked page tells you nothing about your network. It works! lets the request reach the server and shows its page only after the server answers. If the site can't be reached, you see Chrome's own error page or a clear "Can't be reached" message.

• Wildcards: *.baidu.com covers baidu.com and all its subdomains
• Single hosts: www.example.com covers only that host
• Shows the HTTP status code the server returned
• Detects offline caches, so a cached page is never reported as reachable
• Asks for access only to the sites you add
• Collects no data

It works! is not affiliated with any of the sites you add to it.

## Privacy practices

**Single purpose**
Replace the pages of user-chosen websites with a static "It works!" page that confirms the site's server is reachable.

**storage**
Stores the user's list of sites locally.

**scripting**
Registers the content script that shows the "It works!" page, only on the sites in the user's list.

**Host permissions (optional, `*://*/*`)**
Users can add any website, so the hosts can't be known in advance. No host access is granted at install. The options page suggests one site (*.baidu.com), which stays inactive until the user adds it. When the user adds a site, the extension requests access to that site only, and gives it up when the site is removed. Access is used to replace the page and, if the page came from a cache, to send one HEAD request to the same site to confirm that it is reachable.

**Remote code**: No.

**Data usage**: collects none of the listed data types. Tick all three certifications.

**Privacy policy URL**: https://github.com/blaisewang/itworks/blob/main/store/privacy-policy.md

## Images

- Icon: `extension/icons/128.png` (already in the ZIP)
- Screenshots (1280×800): `screenshot-page.png`, `screenshot-options.png`
- Small promo tile (440×280): `promo-440x280.png`

## Package

```sh
cd extension && zip -rX ../store/it-works-1.0.0.zip . -x '*.DS_Store'
```
