# Check of the sign-in theme

A branch of its own, for the check only. It deploys nothing and uses no secrets. Every account, app and page in it is made up; the passwords are drawn at random on the runner.

- `theme`: the sign-in theme and its warm-up script. `today`: the look before it.
- `pages`: Keycloak's own templates of 21.1.1 and 26.8.4, filled with made-up data. `pages/js` holds scripts of Keycloak 26.8.4 (Apache License 2.0).
- `check.mjs`: layout, contrast, keyboard, text size, forced colours and slow loading on those pages.
- `keycloak`: the same theme on a throwaway Keycloak in a container, with real sign-ins.
