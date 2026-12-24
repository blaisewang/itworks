# It works!

A Chrome extension that replaces the sites you choose with a plain "It works!" page, but only when their server really answers.

It is for sites you want to stay off but still open to check whether your connection works. Regular blockers usually stop the request before it is sent, so a blocked page tells you nothing about your network. This one lets the request through and hides the content.

![The "It works!" page shown for www.baidu.com](store/screenshot-page.png)

## Install from source

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder.

Requires Chrome 123 or later.

## Use

Click the extension's icon to open its settings, add a site, and allow access when Chrome asks.

| Entry | Matches |
| --- | --- |
| `www.example.com` | Only that host |
| `*.example.com` | `example.com` and all its subdomains |

What you see when you visit a listed site:

| Situation | Page |
| --- | --- |
| The server answered | "It works!" with the host and HTTP status |
| The server can't be reached | Chrome's own error page |
| The page came from a cache and the server doesn't answer | "Can't be reached" |

## How it works

- A content script runs on listed sites before the page builds any content. It detaches the original document, so its scripts never run, and shows its own page instead.
- If the page came from the HTTP cache or the site's service worker, the extension sends a `HEAD` request without cookies to the same site to check that it is really reachable.
- Site access is optional and requested one site at a time. Nothing is granted at install.

Chrome's preloader may still request a few of the page's images, styles and scripts. They are never shown or run.

## Privacy

The extension collects no data. See the [privacy policy](store/privacy-policy.md).

## License

[MIT](LICENSE)
