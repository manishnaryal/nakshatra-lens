# Security and privacy

Security fixes target the current `main` branch. Use the latest browser export when reproducing an issue.

## Report a vulnerability

Use **Security → Report a vulnerability** to [send a private report](https://github.com/manishnaryal/nakshatra-lens/security/advisories/new). If you cannot access the form, ask [the maintainer](https://github.com/manishnaryal) for a private channel. A public request should contain only the request for contact.

Include the commit, browser version, a minimal reproduction using invented data and the potential impact. Keep exploit details, real birth records, browser storage dumps, account identifiers and credentials out of public issues and pull requests.

## Protect your data

- The standalone app uses browser storage for settings, the current chart and saved profiles. Local storage is accessible to people using the same browser profile. Use a separate browser profile on shared devices.
- Removing a saved profile leaves the current chart in the editor. Clearing browser storage can remove other saved charts too.
- On first use, the app can import an older copy’s charts from the same browser storage. It records that migration so removed profiles stay removed. The original copy remains in browser storage. To erase all copies, clear the app’s storage for each file or site you used, including earlier versions. Keep any charts you need first.
- The app is a single self-contained HTML file. It loads no remote code, and its Content-Security-Policy blocks network requests. Use a trusted copy of the HTML.
- Git ignore rules help avoid accidental additions. They cannot protect data pasted into tracked files, screenshots or issue descriptions.
