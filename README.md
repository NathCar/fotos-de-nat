# fotos de nat

A photography website: a home page with one large photo from every gallery, and one page
per gallery. It's a static [Astro](https://astro.build) site deployed on [Vercel](https://vercel.com).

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

| URL                 | Shows                                                                    |
| ------------------- | ------------------------------------------------------------------------ |
| `/`                 | Home. One large portrait photo from each gallery, picked in `home.yaml`. |
| `/galleries/<slug>` | One gallery.                                                             |

On the home page the site name sits in the middle. Clicking it opens a list of every
gallery, in `number` order. On computers, hovering a name fills the screen with a photo from
that gallery, set with `hover` in its YAML file. Close the
list by clicking outside it or pressing Esc.

In a gallery, the site name sits at the bottom and links back home. On phones it inverts its
colour over photos so it stays readable.

An opening plays the first time someone opens the home page, and again on every
refresh: a blank cream page, a strip of small photos across the middle, then the middle
two grow to fill the screen. It can't be skipped. It doesn't play when coming back from
another page, or for people who ask their device for reduced motion. Add `?intro` to the
home page address to always play it.

On computers the home page has two columns that move in opposite directions as you
scroll. On phones the photos are stacked. Clicking a photo opens its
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
number: 10 # position in the list of galleries; must be unique
title: Japan # shown under the photos and in the page title

# Optional
intro: Two weeks in Tokyo and Kyoto. # description for search engines and link previews
template: strip # layout; defaults to strip
cover: IMG_1240 # link preview photo; defaults to the first one
hover: IMG_1251 # photo behind the list of galleries when hovered; landscape fits best
photos: # which photos, in order; defaults to all, shuffled
  - IMG_1234
  - IMG_1240
  - id: IMG_1251 # longer form, to add alt text
    alt: A narrow street in Kyoto at dusk
```

See the [config reference](#gallery-config-reference) for every field, including
what happens when it's left out.

### 3. Publish

Commit and push. Vercel builds and deploys the site, and the gallery appears in the list on
the home page. To show one of its photos on the home page too, add it to the `wall` list in
`src/content/home.yaml`.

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
  - japan/DSCF5955
```

- **Add, remove or reorder photos:** edit the list and push. The photo must be one of
  the gallery's photos. List at least two.
- **Order:** photos go left, right, left, right (top to bottom on phones). The first two
  are the ones that grow in the opening.
- **Shape:** each photo gets a 2:3 portrait space, the shape of a 35mm portrait, so those show
  whole as you scroll. Landscape photos are cropped to fit.

## Gallery config reference

### Required

| Field    | Meaning                                            |
| -------- | -------------------------------------------------- |
| `number` | Position in the list of galleries. Must be unique. |
| `title`  | Shown under the photos and in the page title.      |

### Optional

| Field       | Meaning                                                                                                 | If left out                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `intro`     | The page description for search engines and link previews.                                              | "Film Photography from Japan.", built from the site `tagline` and title |
| `template`  | How the photos are laid out. See [Templates](#templates).                                               | `strip`                                                                 |
| `cover`     | The gallery's link preview, and where `carousel` opens.                                                 | The first photo                                                         |
| `hover`     | The photo that fills the screen when the gallery is hovered in the home page list. Landscape fits best. | The cover if it's landscape, else the first landscape photo             |
| `photos`    | Which photos to show, in this order.                                                                    | Every photo in the folder, in random order, reshuffled on each deploy   |
| `folder`    | The Cloudinary folder to read photos from.                                                              | The filename without `.yaml`                                            |
| `filmStock` | Added to the page title and photo descriptions.                                                         | Not shown                                                               |

### Photo entries

Each item in `photos` is one of:

- **a photo name**, e.g. `- IMG_1234`: the uploaded filename without its extension;
- **or an object**, to add alt text:

  ```yaml
  - id: IMG_1251 # required: the photo name
    alt: A narrow street in Kyoto at dusk # optional
  ```

- **or a group in square brackets**, e.g. `- [IMG_1234, IMG_1240]`: photos shown side by
  side in the `story` template. Other templates show them one after another.

Alt text describes the photo for screen readers. Photos without `alt` use the
gallery title.

### Errors

The build stops with a clear error if:

- two galleries share a `number`;
- a listed photo, the `cover` or the `hover` photo isn't in the Cloudinary folder;
- the folder is empty or contains a public (non-protected) photo;
- `template` names a template that doesn't exist.

## Templates

Set `template:` in a gallery's YAML file to choose its layout.

| Template   | Layout                                                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `carousel` | One photo at a time in a looping, draggable horizontal strip. Opens on the `cover`.                                                                                       |
| `scatter`  | A vertical scroll of photos at varied sizes and positions, with plenty of white space. Photos load as you scroll and fade in. On phones, photos alternate left and right. |
| `story`    | A vertical scroll of full-width photos, pairs and small rows of similar shots, grouped by you.                                                                            |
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

In `story`, each item in `photos` is one row, top to bottom, and nothing is cropped:

- **One landscape:** the full width of the screen.
- **One portrait:** centred, almost the height of the screen.
- **Two:** side by side, as large as fits.
- **Three or more:** smaller, with wide margins. Three portraits work best.

On phones, landscapes take the full width and portraits sit two across. If a row has an
odd number of portraits, the first takes the full width.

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

| Field                | Type                                           |
| -------------------- | ---------------------------------------------- |
| `slug`, `title`      | string                                         |
| `number`             | number                                         |
| `filmStock`, `intro` | string, optional                               |
| `cover`              | 1-based photo index, optional                  |
| `photos`             | array of `Photo`                               |
| `rows`               | the same photos, grouped as listed in the YAML |

Each photo has `width`, `height` and `alt`. The rest of its fields are used by the
`Photo` component.

### 2. Register it

Templates are registered in two files:

- Add the name to `src/templates/names.ts`:

  ```ts
  export const TEMPLATE_NAMES = [
    "carousel",
    "scatter",
    "story",
    "strip",
    "vertical",
  ] as const;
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
    story/                    the vertical scroll of grouped photos
    scatter/                  the scattered vertical-scroll template
    strip/                    the sideways-scrolling row with click-to-enlarge
  home/
    GalleryMenu.astro         the list of galleries
    gallery-menu.ts           opening, closing and previews for that list
    Wall.astro, wall.ts       the large photos and how they move on scroll
    FilmstripIntro.astro      the opening's layout and animation
    filmstrip-intro.ts        when the opening starts and ends
  components/
    Photo.astro               one protected, responsive photo
    RememberScroll.astro      keeps your place on the home page
    nav/SiteNav.astro         the site name that links home
    GalleryInfo.astro         a gallery's title
    BaseHead.astro            title, description, link-preview tags
  lib/
    cloudinary.ts             lists folders, builds signed URLs (build time only)
    content-source.ts         YAML + Cloudinary → galleries, with validation
    home.ts                   home.yaml → photos, with validation
  pages/                      "/" and "/galleries/<slug>"
scripts/upload-photos.mjs     resizes and uploads photos
public/favicon.svg            browser tab icon
vercel.json                   redirects for old URLs
```
