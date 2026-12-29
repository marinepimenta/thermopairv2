# Editing texts and photos in WordPress

The site stays a static Next.js export. WordPress (Flywheel, site Thermopairhvac)
is only a content panel, like for the blog.

## How it works

1. `npm run cms:catalog` lists every editable English text (787) and photo (21)
   and writes `cms/catalog.json` plus `cms/scf-field-groups.json`.
2. In WordPress, the free plugin **Advanced Custom Fields** holds one field per
   text, pre-filled with today's copy, on six pages: `site-inicio`,
   `site-servicos`, `site-area-atendida`, `site-trabalhe-conosco`,
   `site-geral`, `site-fotos` (WordPress pages "Site · …", ids in
   `cms/wp-pages.json`). Import `cms/scf-field-groups.json` in
   *ACF > Tools > Import*. Installed plugin: the free **Advanced Custom Fields**
   (Flywheel's plugin directory does not offer Secure Custom Fields; the format
   is the same).
3. Before every build, `scripts/cms-pull.mjs` (npm `prebuild`) reads those
   pages through the REST API and writes `src/content/wp-content.json`
   (not committed). `src/i18n/dictionaries.ts` applies it on top of the code.
   Edited photos are downloaded into `public/` during the build (JPG, 5 MB max),
   so visitors never load images from Flywheel.
4. If WordPress is down, slow or misconfigured, the file is empty and the site
   is built from the code exactly as before.

Kept in the code: layout, forms, reviews, privacy policy, blog chrome.

## Languages

Editors write in English. An edited text shows in the other languages once its
translation is added to `src/i18n/dict/<lang>.json`; until then those pages
keep today's translation of the old text, and the build log lists what needs
translating (`cms warning: pt: 2 edited text(s) still need a translation`).

## Placeholders

A text with `{phone}`, `{email}` … must keep them. An edit that drops one is
ignored (build log warning) and the code's text is used.

## Preview locally

    CMS_CONTENT_FILE=sample.json npm run build

where `sample.json` is a list of pages shaped like the REST answer:
`[{ "slug": "site-inicio", "acf": { "t_b3fd9b7e4e": "New headline" } }]`.

## Forms

`RequestForm` and `CareersForm` post to Contact Form 7 on the same WordPress
(`src/lib/wp-forms.ts`). CF7 emails Thermopair and sends the customer an
automatic reply (its "Mail (2)"). Setup texts: `cms/contact-form-7/`. Set the
form ids as GitHub Actions variables `CF7_REQUEST_FORM_ID` and
`CF7_CAREERS_FORM_ID`; without them the forms only show the thank-you message.
