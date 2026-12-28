# Folder Breadcrumbs

An [Obsidian](https://obsidian.md) plugin for vaults where a folder has its own page: a note inside it, with the same
name (`Projects/House/House.md`). It lets you move up from any note, using the folders alone. There's nothing to add to
your notes.

## Use

**On a computer**, in the path Obsidian shows at the top of a note (`Home / Projects / House / Garden`):

- Clicking a folder opens its page. With Ctrl or Cmd, it opens in a new tab.
- Your home page comes first, if you choose one in the settings.
- What there's no use showing is hidden: a folder without a page inside one that has a page, and the folder of a page
  that would show its name twice.
- Other folders without a page do what they always do: Obsidian shows them in the file explorer.

**On a phone**, Obsidian doesn't show this path. Add the command "Show the pages above" to the navigation bar
(Settings > Interface > Navigation): it opens a menu with the same pages.

| Command | |
| --- | --- |
| Show the pages above | A menu, from the home page to the nearest page. With only one page above, opens it. |
| Go to the page above | The nearest page, or the home page if there's none |
| Go to the home page | |

## Settings

| Setting | Default | |
| --- | --- | --- |
| Home page | None | The note shown as the first level |
| Archive folder | None | See below |
| Icons in the menu | A file | One folder a line, for example `Projects: folder #0082C3`, with a [Lucide](https://lucide.dev) icon. Its subfolders have the same, unless they have their own line. |
| Language | Obsidian's | Of the settings and commands: English or French |

**Archive folder**: if you archive notes by moving them to the same path under one folder
(`Projects/House/Letter.md` to `Archive/Projects/House/Letter.md`), an archived folder without its own page leads to
the page of the folder it came from.

## What it isn't

It only knows folders. To build a hierarchy from properties, links or tags, see
[Breadcrumbs](https://github.com/michaelpporter/breadcrumbs). To create, rename or hide folder notes, see
[Folder notes](https://github.com/LostPaul/obsidian-folder-notes).

The path at the top and the phone's navigation bar aren't part of Obsidian's official API. If an update changes them,
the path stays as Obsidian draws it, or the menu opens elsewhere on the screen. The commands still work.

## Install

With [BRAT](https://github.com/TfTHacker/obsidian42-brat): "Add beta plugin", then `barthelemy-simon/folder-breadcrumbs`.

## Develop

`npm install`, `npm test`, `npm run build`. `src/levels.ts` finds the pages, `src/header.ts` draws the path and
`src/menu.ts` the menu.

To release: change the version in `manifest.json`, `package.json` and `versions.json`, add it to `CHANGELOG.md`, then
merge the pull request into `main`. GitHub tests and builds it, and prepares a draft release to publish by hand.

`main` is protected: changes go through a pull request that passes the "verify" check. `.github/ruleset-main.json` holds
these rules, to import in Settings > Rules > Rulesets.
