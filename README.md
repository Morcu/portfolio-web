# davidmorcuende.com

Personal website of David Morcuende. Built with [Astro](https://astro.build) and deployed on Netlify.

## Run it

You need Node 22.

```
npm install
npm run dev       # http://localhost:4321, reloads as you edit
npm run build     # builds into dist/ and checks the result
npm run preview   # serves dist/ as it will look online
```

`npm run build` stops with a message if an entry has a missing or misspelt field, a link inside the site leads nowhere, an image has no description, or a phone or ID number slips into the text.

## Change the content

| What | Where |
| --- | --- |
| Events and talks | `src/data/events.yaml` |
| Jobs | `src/data/jobs.yaml` |
| Blocks of the circuit | `src/data/circuit.yaml` |
| Policy papers, EU projects, standards | `src/data/papers.yaml`, `eu-projects.yaml`, `standards.yaml` |
| Smaller projects and articles | `src/data/projects.yaml`, `writing.yaml` |
| Degrees and certificates | `src/data/degrees.yaml`, `certificates.yaml` |
| Links in the footer and the menu | `src/lib/site.ts` |
| Everything else on each page | `src/pages/` |

A new event is a block like this at the top of `events.yaml`:

```yaml
- year: 2027
  when: Mar
  name: Name of the event
  place: Strasbourg
  country: France      # leave it out if it was online
  kind: talk           # talk, webinar, organise or attend
  role: What I did there
  url: https://...     # optional
  home: true           # optional, also shows it on the home page
```

The counts, the filters and the map of Europe update by themselves. The lines on the world map of the home page are drawn in `src/assets/world.png`.

## Contact address

The email address is not in the code. Set `PUBLIC_CONTACT_EMAIL` in Netlify (Project configuration, Environment variables), or in a `.env` file on your computer. Without it, the footer shows the link to book a call.

## Visits

Google Analytics is set in `src/lib/site.ts` and runs only on davidmorcuende.com, after the visitor accepts the notice. Previews and your own computer are never counted. Do not add it again as a Netlify snippet.

## Credits

Typeface: [Red Hat Display](https://fonts.google.com/specimen/Red+Hat+Display) (OFL). Icons: [Tabler Icons](https://tabler.io/icons) (MIT). The logos belong to their owners.
