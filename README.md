# cattery-site

The landing page and the user documentation of
[Cattery](https://github.com/lambdalisue/cattery), published at
[cattery.lambdalisue.com](https://cattery.lambdalisue.com). Built with
[Astro](https://astro.build) and [Starlight](https://starlight.astro.build).

## Where its words come from

A fact about Cattery stays in the one place that owns it, and the site reads
it from Cattery's repository when it is built (`scripts/source.mjs`):

| On the site | Comes from, in `lambdalisue/cattery` |
| --- | --- |
| Window, Settings, Preferences | `docs/spec/` |
| Concept | `docs/concept.md` |
| The tables of keys | `crates/cattery/keys/` |
| The themes | `crates/cattery/themes/` |
| Logos and icons | `assets/logo/` |

The pages these make are not in Git; change the file they come from, over
there. What is
written here, in `src/content/docs/docs/`, is only what no other file holds:
the introduction, how to install, how to get started, and what the site
measures. When something there is a promise about behaviour, link to the
spec's page rather than repeating it.

A spec shown here links to other pages by absolute URL, or names another spec
as `` `settings.md` ``, which becomes a link. The build refuses a relative
link.

## It describes the latest release

`.github/workflows/site.yml` builds with Cattery's files as they are in the
latest release, so what `main` has and no release does is not shown. The pages
written here have no such guard: merge a change to them that needs a new
release after that release.

It runs when `main` changes and once a day, which is when a new release of
Cattery reaches the site; run it by hand to have one there at once. GitHub
stops the daily run after 60 days without a commit here. The custom domain is set in the repository's Pages settings; a `CNAME` file has no effect
with this kind of deployment.

## Development

With Node.js 24, and Cattery's repository checked out beside this one:

```sh
npm ci
npm run dev   # serves the site, with Cattery's files as they are over there
npm run ci    # tests, type check, build and link check
```

`CATTERY_SOURCE=<folder>` takes them from another place, but
`npm run check` looks beside this repository only.

`public/social.png` is the top of the landing page in the light theme,
pictured at 1200x630.

## Screenshots

The pictures in `src/assets/screenshots/` are of the released app, in a macOS
VM of [vitro](https://github.com/lambdalisue/vitro)'s, with made-up projects.
Take them again when a release changes what they show:

```sh
vitro run macos
sh scripts/screenshots/shoot.sh <vm> <Cattery.dmg> <folder>
node scripts/screenshots/crop.mjs <folder>
```

Look at each one at full size before adding it: `shoot.sh` presses keys
without seeing what they did, and `crop.mjs` cuts where the windows open on
the VM's 1920x1440 screen. `tide.png`, which the made-up program shows, is
drawn by `tide.mjs`.

## Analytics

`src/components/Analytics.astro` holds the ID of the Google Tag Manager
container that the sites under lambdalisue.com share, and puts its tag on every
page of a production build. `privacy.md` tells visitors what is measured; keep
it true to what the container does.

## Licence

MIT. See [LICENSE](LICENSE).
