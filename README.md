# fotos de nat

A photography website: a home page of photos from every gallery, an index of
numbered galleries, and one page per gallery. It's a static [Astro](https://astro.build) site deployed on [Vercel](https://vercel.com).

Photos aren't stored in this repo. They live in [Cloudinary](https://cloudinary.com)
as protected 2000px copies, and each gallery is a short YAML config file.

- **Live site:** [fotosdenat.com](https://fotosdenat.com)
- **Stack:** Astro 5, TypeScript, Cloudinary, Vercel

## Contents

- [Use this repo for your own photos](#use-this-repo-for-your-own-photos)
- [Pages](#pages)
- [Add or change a gallery](#add-or-change-a-gallery)
- [Change the home page](#change-the-home-page)
- [Gallery config reference](#gallery-config-reference)
- [Templates](#templates)
- [Add a new template](#add-a-new-template)
- [How photos are protected](#how-photos-are-protected)
- [Commands](#commands)
- [Project structure](#project-structure)

## Use this repo for your own photos

You need Node 20 or later, a free [Cloudinary](https://cloudinary.com) account, and a
free [Vercel](https://vercel.com) account.

### 1. Get the code

Clone the repo, then install:

```bash
git clone https://github.com/<you>/<your-repo>.git
cd <your-repo>
npm install
```

### 2. Connect Cloudinary

1. In the Cloudinary console, go to **Settings → API Keys**. Note the **cloud name**
   (shown at the top), the **API key** and the **API secret**.
2. Create your local env file and fill in those three values:

   ```bash
   cp .env.example .env
   ```

   ```
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

   `.env` is gitignored. The values are only read at build time and never reach the
   browser.

### 3. Make the site yours

Edit `src/site.config.ts`:

| Field         | Used for                                                        |
| ------------- | --------------------------------------------------------------- |
| `name`        | The name in the navigation, page titles and link previews       |
| `tagline`     | Home page title (`name — tagline`) and default descriptions     |
| `description` | Home page description for search engines and link previews      |
| `url`         | Your site's address, used for canonical links and link previews |
| `locale`      | The page language, e.g. `en`                                    |

Also replace `public/favicon.svg` with your own icon.

In `vercel.json`, delete the `redirects` block. Those redirect this site's old URLs
and don't apply to yours. Keep `"trailingSlash": false`.

### 4. Replace the galleries

Replace the galleries in `src/content/galleries/` with your config files. These point at photos in
my Cloudinary account, so they won't build with yours. To add your own see
[Add or change a gallery](#add-or-change-a-gallery).

Check it locally:

```bash
npm run dev      # http://localhost:4321
```

### 5. Deploy to Vercel

1. Push the repo to GitHub.
2. In Vercel, choose **Add New → Project** and import the repo. Vercel detects Astro,
   so keep the default settings.
3. Before the first deploy, open **Environment Variables** and add the three
   `CLOUDINARY_*` variables. Tick both **Production** and **Preview**, otherwise
   pull request previews fail to build. Mark the secret as **Sensitive**.
4. Deploy. To use your own domain, add it in **Settings → Domains**, and make sure
   it matches `url` in `src/site.config.ts`.

Every push to `main` redeploys the site, and every pull request gets a preview.

## Pages

| URL                 | Shows                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `/`                 | Home. One large portrait photo from each gallery, two to a screen, picked in `home.yaml`.                                   |
| `/galleries`        | Every gallery, number 1 at the top, over a greyed-out staircase of small photos. Hover a cover to see 3 more of its photos. |
| `/galleries/<slug>` | One gallery, over a greyed-out galleries list (on computers).                                                               |

The navigation sits at the bottom of every page except the home page, where only the site
name shows, in the middle of the screen. On phones it's centred and inverts
its colour over photos so it stays readable.

An opening plays the first time someone opens the home page, and again on every
refresh: a blank cream page, a strip of small photos across the middle, then the middle
two grow to fill the screen. It can't be skipped. It doesn't play when coming back from
another page, or for people who ask their device for reduced motion. Add `?intro` to the
home page address to always play it.

On computers the home page has two columns that move in opposite directions as you
scroll. On phones the photos are stacked, two to a screen. Clicking a photo opens its
gallery. The top-left corner names the gallery of the photo at the top (of the left
column, on computers), and the bottom-right corner the one at the bottom (of the right).

## Add or change a gallery

### 1. Upload the photos

Put the photos for one gallery in a folder on your computer, then run:

```bash
npm run upload -- japan ~/Pictures/export/japan
```

- `japan` is the gallery's slug. It becomes the Cloudinary folder and the URL
  (`/galleries/japan`).
- Each photo is resized to at most 2000px on the long edge, has its metadata
  removed, and is uploaded as a protected asset. Your full-resolution files never
  leave your computer, so keep them in your own archive.
- Photos are named after their filename without the extension, e.g. `IMG_1234.jpg`
  becomes `IMG_1234`.
- Re-running the command skips photos that are already uploaded. Add `--replace` to
  overwrite them, for example after re-editing.

Always upload with this script, not through the Cloudinary website. The website
creates public, full-size assets, and the build refuses them.

### 2. Add the config file

Create `src/content/galleries/japan.yaml`. The filename must match the slug you
uploaded to.

Only `number` and `title` are required. This is a complete, working gallery:

```yaml
number: 10
title: Japan
```

It shows every photo in the `japan` folder in the slider, in random order.

Add optional fields to control more:

```yaml
# Required
number: 10 # position in the galleries index; must be unique
title: Japan # shown under the photos and in the page title

# Optional
intro: Two weeks in Tokyo and Kyoto. # description for search engines and link previews
template: strip # layout; defaults to strip
cover: IMG_1240 # cover photo; defaults to the first one
preview: [IMG_1234, IMG_1251] # up to 3 photos shown on hover in the galleries index
photos: # which photos, in order; defaults to all, shuffled
  - IMG_1234
  - IMG_1240
  - id: IMG_1251 # longer form, to add alt text
    alt: A narrow street in Kyoto at dusk
```

See the [config reference](#gallery-config-reference) for every field, including
what happens when it's left out.

### 3. Publish

Commit and push. Vercel builds and deploys the site, and the gallery appears in the
galleries index.

### Changing a gallery later

- **Reorder, remove or add photos:** edit the `photos` list and push.
- **Change the order of galleries:** change their `number` values.
- **Remove a photo:** if it's also listed in `home.yaml`, remove it there too, or the
  build stops with an error naming it.
- **Remove a gallery:** delete its YAML file and any of its photos in `home.yaml`. The photos stay in Cloudinary until you
  delete the folder there.
- **A gallery with no `photos` list** shows every photo in its folder. New uploads
  appear on the next deploy. Nothing changes in git, so trigger one from Vercel
  (**Deployments → ⋯ → Redeploy**).

## Change the home page

The large photos are the `wall` list in `src/content/home.yaml`, one per line, as
`gallery/photo`: the gallery's YAML filename without `.yaml`, then the photo's name
from that gallery.

```yaml
wall:
  - argentina/IMG_3058
  - japan/DSCF6018
```

- **Add, remove or reorder photos:** edit the list and push. The photo must be one of
  the gallery's photos. List at least two.
- **Order:** photos go left, right, left, right (top to bottom on phones). The first two
  are the ones that grow in the opening.
- **Shape:** portrait photos fit best. Every photo is cropped to fill its half of the screen.

### The staircase behind the galleries list

The small greyed-out photos behind `/galleries` are the `photos` list in the same file.

- **Add, remove or reorder photos:** edit the list and push. The photo must be one of
  the gallery's photos.
- **Where each photo goes:** photos fill the staircase in list order. Open
  the galleries list with `?guide` at the end of the address (`/galleries?guide`)
  to see a label on every photo with its number, its `[column, row]` and its name.
- **Put a photo in an exact spot:** write it with `at: [column, row]`. Columns run
  1–12 across the computer screen, rows 1 and up from the top. The other photos fill
  the remaining staircase spots in order, skipping the ones you've taken.

  ```yaml
  photos:
    - photo: japan/DSCF6018
      at: [12, 1]
    - argentina/IMG_3058
  ```

  Two photos can't share a spot; the build stops and says which one. Fixed spots only
  apply on computers: phones use a narrower 4-column staircase in list order.

### Pages stacked like nicotherin

On computers each page keeps the previous one greyed out behind it: a staircase of photos
behind the galleries list, and the galleries list behind a gallery. Moving between
them crossfades, and each greyed-out page stays scrolled where you left it. Phones
show only the current page. Clicking the white space in a gallery fades back to
the galleries list. The crossfade needs Chrome, Edge or Safari 18+;
Firefox switches pages without it.

## Change the galleries index

- **Order of galleries:** change their `number` values. 01 sits at the top.
- **Cover:** set `cover` in the gallery's YAML to a photo name.
- **Hover preview:** set `preview` to up to 3 photo names. They show beside the cover,
  at the cover's height, so the row never changes size. Left out, the next photos in
  the gallery are used.

```yaml
cover: IMG_3100
preview:
  - IMG_3070
  - IMG_3081
  - IMG_3092
```

- **Order of photos inside a gallery:** the order of its `photos` list.

## Gallery config reference

### Required

| Field    | Meaning                                                              |
| -------- | -------------------------------------------------------------------- |
| `number` | Position in the galleries index, shown as `( 01. )`. Must be unique. |
| `title`  | Shown under the photos and in the page title.                        |

### Optional

| Field       | Meaning                                                       | If left out                                                             |
| ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `intro`     | The page description for search engines and link previews.    | "Film Photography from Japan.", built from the site `tagline` and title |
| `template`  | How the photos are laid out. See [Templates](#templates).     | `strip`                                                                 |
| `cover`     | The gallery's cover in the galleries index and link previews. | The first photo                                                         |
| `preview`   | Up to 3 photos shown beside the cover on hover.               | The next photos after the cover                                         |
| `photos`    | Which photos to show, in this order.                          | Every photo in the folder, in random order, reshuffled on each deploy   |
| `folder`    | The Cloudinary folder to read photos from.                    | The filename without `.yaml`                                            |
| `filmStock` | Shown on the galleries index.                                 | Not shown                                                               |

### Photo entries

Each item in `photos` is either:

- **a photo name**, e.g. `- IMG_1234`: the uploaded filename without its extension;
- **or an object**, to add alt text:

  ```yaml
  - id: IMG_1251 # required: the photo name
    alt: A narrow street in Kyoto at dusk # optional
  ```

Alt text describes the photo for screen readers. Photos without `alt` use the
gallery title.

### Errors

The build stops with a clear error if:

- two galleries share a `number`;
- a listed photo or the `cover` isn't in the Cloudinary folder;
- the folder is empty or contains a public (non-protected) photo;
- `template` names a template that doesn't exist.

## Templates

Set `template:` in a gallery's YAML file to choose its layout.

| Template   | Layout                                                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `carousel` | One photo at a time in a looping, draggable horizontal strip. Opens on the `cover`.                                                                                       |
| `scatter`  | A vertical scroll of photos at varied sizes and positions, with plenty of white space. Photos load as you scroll and fade in. On phones, photos alternate left and right. |
| `strip`    | The default. A row of photos that scrolls sideways with a trackpad, mouse wheel or swipe. Click a photo to enlarge it; click again or press Esc to shrink it.             |

In `scatter`, the order of `photos` sets the layout, and `cover` has no effect
because the gallery always starts at the top. The layout depends on the gallery's
photos:

- **Mostly landscape:** a repeating pattern of offset pairs and single wide photos.
  Portraits get narrower slots.
- **Mostly portrait:** two photos per row, offset vertically and alternating sides.
  A landscape always shares its row with a portrait and takes about two thirds of
  the width. If your list puts two landscapes next to each other, the second moves
  down to pair with the next portrait.

On phones, photos alternate left and right, and landscapes fill the full width.

In `strip`, photos appear in the order of `photos`, and the row always starts at the
first photo. Only one photo is enlarged at a time. On phones and other tall screens
the photos stack vertically instead, and tapping a portrait widens it to the screen
width.

## Add a new template

A template decides how a gallery's photos are laid out. Every gallery picks one with
its `template` field. Here's how to add one, using a vertical scroll as the example.

### 1. Create the component

Create `src/templates/vertical/Vertical.astro`. A template receives one prop,
`gallery`, and should render each photo with the shared `Photo` component so it gets
the signed URLs, responsive sizes and download protection:

```astro
---
import Photo from "../../components/Photo.astro";
import type { Gallery } from "../../lib/types";

interface Props {
  gallery: Gallery;
}

const { gallery } = Astro.props;
---

<section class="vertical" aria-label={`${gallery.title} gallery`}>
  {
    gallery.photos.map((photo, i) => (
      <Photo
        photo={photo}
        priority={i === 0}
        sizes="min(100vw, 1600px)"
        class="v-photo"
      />
    ))
  }
</section>

<style>
  .vertical {
    height: calc(100dvh - var(--nav));
    overflow-y: auto;
    display: grid;
    justify-items: center;
    gap: 24px;
    padding: 24px;
  }
  .vertical :global(.v-photo) {
    max-height: calc(100dvh - var(--nav) - 48px);
    width: auto;
  }
</style>
```

`Photo` takes these props:

| Prop       | Meaning                                                                |
| ---------- | ---------------------------------------------------------------------- |
| `photo`    | One entry from `gallery.photos`                                        |
| `priority` | `true` for the first photo on screen, so it loads first                |
| `sizes`    | How wide the photo is displayed, e.g. `"50vw"`. Defaults to `"100vw"`. |
| `class`    | A class name to style the photo from your template                     |

The `gallery` object contains:

| Field                | Type                          |
| -------------------- | ----------------------------- |
| `slug`, `title`      | string                        |
| `number`             | number                        |
| `filmStock`, `intro` | string, optional              |
| `cover`              | 1-based photo index, optional |
| `photos`             | array of `Photo`              |

Each photo has `width`, `height` and `alt`. The rest of its fields are used by the
`Photo` component.

### 2. Register it

Templates are registered in two files:

- Add the name to `src/templates/names.ts`:

  ```ts
  export const TEMPLATE_NAMES = ["carousel", "scatter", "vertical"] as const;
  ```

- Map the name to the component in `src/templates/index.ts`:

  ```ts
  import Vertical from "./vertical/Vertical.astro";

  export const TEMPLATES: Record<TemplateName, AstroComponentFactory> = {
    carousel: Carousel,
    scatter: Scatter,
    vertical: Vertical,
  };
  ```

The names live in a separate file because the gallery config schema can't import
`.astro` components. If the two files get out of sync, `npm run build` fails with a
type error naming the missing template.

### 3. Use it

Set `template: vertical` in any gallery's YAML file.

### Things to know

- **Photo sizing:** `Photo.astro` takes a `sizes` prop that tells the browser how
  wide the photo will be on screen, so it downloads the smallest file that looks
  sharp. It defaults to the full screen width. Set it whenever your photos are
  narrower, as in the example above. Pass `class` to style the photo from your
  template with `:global(...)`, since Astro scopes styles to each component.
- **Interactivity:** put client-side code in the template's own folder and load it
  from a `<script>` in the component, as `carousel.ts` and `scatter.ts` do.
- **Page scroll:** `global.css` sets `overflow: hidden` on `body`, so a scrolling
  template should scroll its own container, as in the example above.
- **Navigation:** the bottom bar is `--nav` tall. Leave room for it, e.g. with
  `padding-bottom: var(--nav)`.

## How photos are protected

Nothing a browser can display is fully safe from a screenshot, but no full-resolution
file is ever online:

- Only 2000px copies are uploaded. The originals stay on your computer.
- Photos are stored as **authenticated** assets, so only URLs signed at build time
  work. Nobody can change a URL to get a different size.
- Right-click, drag and long-press saving are turned off on photos.

## Commands

| Command                                         | Does                                       |
| ----------------------------------------------- | ------------------------------------------ |
| `npm run dev`                                   | Start a local server at localhost:4321     |
| `npm run build`                                 | Type-check, then build the site to `dist/` |
| `npm run preview`                               | Serve the built site locally               |
| `npm run upload -- <slug> <folder> [--replace]` | Resize and upload a folder of photos       |
| `npm run format`                                | Format the code with Prettier              |

## Project structure

```
src/
  site.config.ts              site name, tagline, description, URL
  content.config.ts           schema for the gallery and home YAML files
  content/galleries/          one YAML file per gallery
  content/home.yaml           photos on the home page
  templates/
    names.ts                  list of template names
    index.ts                  template name → component
    carousel/                 the horizontal carousel template
    scatter/                  the scattered vertical-scroll template
    strip/                    the sideways-scrolling row with click-to-enlarge
  home/
    Wall.astro, wall.ts       the large photos and how they move on scroll
    FilmstripIntro.astro      the opening's layout and animation
    filmstrip-intro.ts        when the opening starts and ends
    OverviewGrid.astro        the staircase of photos behind the galleries list
    overview-layout.ts        where each of those photos sits
  components/
    Photo.astro               one protected, responsive photo
    RememberScroll.astro      keeps a page's scroll for when it's shown greyed out
    nav/SiteNav.astro         the bottom navigation
    GalleryInfo.astro         a gallery's title
    BaseHead.astro            title, description, link-preview tags
  lib/
    cloudinary.ts             lists folders, builds signed URLs (build time only)
    content-source.ts         YAML + Cloudinary → galleries, with validation
    home.ts                   home.yaml → photos, with validation
  pages/                      "/", "/galleries" and "/galleries/<slug>"
scripts/upload-photos.mjs     resizes and uploads photos
public/favicon.svg            browser tab icon
vercel.json                   redirects for old URLs
```
