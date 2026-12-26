# Sign-in theme

`ham` is the login theme of auth.ham-san.net, made for Keycloak 21.1.1. It extends the built-in `keycloak` theme and replaces no template: the look is one stylesheet, a small script and a few English messages. Fonts and pictures come from the theme itself.

## Install or change

1. Dump the Keycloak database and check that the dump can be read.
2. Put `ham` on the server and mount it read-only at `/opt/keycloak/themes/ham`.
3. Recreate the container. Sign-in stops for up to four minutes.
4. Run `warm.sh <base url> <client id> <redirect uri, encoded>`. Keycloak 21 can fail the first parallel requests for a stylesheet or script after a start, so each file is fetched once, alone.
5. Set `loginTheme` of the realm to `ham`, then sign in with a test account.

To undo, clear `loginTheme`. This needs no restart.

Keycloak lets browsers keep theme files for 30 days. When a file changes, give it a new name in `theme.properties` or in the stylesheet.
