# Rebel Issues (for Matomo)

[![PHPCS check](https://github.com/Digitalist-Open-Cloud/RebelIssues/actions/workflows/phpcs.yaml/badge.svg)](https://github.com/Digitalist-Open-Cloud/RebelIssues/actions/workflows/phpcs.yaml)
[![Semgrep OSS scan](https://github.com/Digitalist-Open-Cloud/RebelIssues/actions/workflows/semgrep.yaml/badge.svg)](https://github.com/Digitalist-Open-Cloud/RebelIssues/actions/workflows/semgrep.yaml)
[![Test plugin with Matomo](https://github.com/Digitalist-Open-Cloud/RebelIssues/actions/workflows/matomo.yaml/badge.svg)](https://github.com/Digitalist-Open-Cloud/RebelIssues/actions/workflows/matomo.yaml)
[![PHPStan check](https://github.com/Digitalist-Open-Cloud/RebelIssues/actions/workflows/phpstan.yaml/badge.svg)](https://github.com/Digitalist-Open-Cloud/RebelIssues/actions/workflows/phpstan.yaml)

A **Report an issue** button in the top bar of Matomo. It opens a new GitHub issue for the plugin
you are looking at, filled in with what the developers need to know.

## Install

Put this repository in `plugins/RebelIssues` and activate it:

```sh
./console plugin:activate RebelIssues
```

## Which plugins

The button lists the active plugins whose `plugin.json` has an issues page of the
Digitalist-Open-Cloud organisation on GitHub:

```json
"support": {
    "issues": "https://github.com/Digitalist-Open-Cloud/<repository>/issues"
}
```

Without any such plugin the button is not shown. Users who are not logged in never see it. On a
page that belongs to none of these plugins the button is grey and does nothing.

## Use

1. On a page of one of the plugins, click **Report an issue**.
2. Choose **Something is wrong** or **A wish**. A bug asks what you did, what happened and what
   you expected; a wish asks what you would like and why. Questions left empty are left out.
3. Write a title.
4. Choose what to add: plugin version, Matomo version, report and period, and browser are on.
   For a bug, the JavaScript errors of the Matomo page since it was loaded are on too: the latest
   ten, with `token_auth` and similar values blanked out. Website name and segment are off, as
   they can show client data.
5. Optional: **Copy screenshot**. The browser asks which tab to capture; pick the Matomo tab.
   The picture goes to the clipboard.
6. **Continue on GitHub** opens the new issue in a new tab. Paste the screenshot with Cmd+V or
   Ctrl+V, check the text and submit it with your own GitHub account.

Nothing is sent from Matomo. The issue gets the labels `from-matomo` and `bug` or `enhancement` when the
person who submits it may set labels in the repository and the labels exist there.

Copying the screenshot needs a browser that can capture a tab and write images to the clipboard,
such as Chrome, Edge, Firefox or Safari. Where it fails, the dialog says so; take a screenshot
yourself and paste it.

## Tests

From the root of Matomo:

```sh
./console tests:run RebelIssues
deno test --allow-read plugins/RebelIssues/tests/js
```

## License

GPL v3 or later, see [LICENSE.md](LICENSE.md).
