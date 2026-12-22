# 🍒 Welcome to CherryOnTech's v3.0 Website

We are a tech squad! We support each other as we learn and grow in our tech careers. We got the idea from [Mo Hampton](https://twitter.com/MoxieHampton)'s [JuneteenthConf](https://www.juneteenthconf.com/) talk, "[Breaking into Tech](https://www.youtube.com/watch?v=2N5fI5j-IIs)." Learn more about us in an upcoming blog post!

## 💻 Tech Stack

This website is built using [Astro](https://astro.build/), a static site generator that allows different frameworks to be used. We are using [React](https://react.dev/) and [Tailwind CSS](https://tailwindcss.com/) specifically in this Astro project.

## ⚙️ Installation

- Node.js version v22.12.0 or higher is required.
- npm is included with Node.js. If you do not have npm installed, install Node.js from the official website: https://nodejs.org/

1. Clone the repo: `git clone https://github.com/cherryontech/website-v3.0.git`
2. Go to the source folder: `cd website-v3.0`
3. Install dependencies: `npm install`
4. Run the website locally: `npm run dev`
5. Visit localhost at http://localhost:4321/

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   └── Welcome.astro
│   ├── layouts
│   │   └── Layout.astro
│   └── pages
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## Airtable API Worker

Pages that use Airtable should retrieve data through the Cloudflare Worker. Keep the Airtable personal access token in the Worker only; never put it in frontend environment variables. A single read-only PAT can serve multiple pages and bases when it has access to each required base. Configure a separate base ID for each Airtable data source.

For local development, copy `workers/content-api/.dev.vars.example` to `workers/content-api/.dev.vars`, then set `AIRTABLE_PAT` and the base ID variables required by the pages you are working on. Set `PUBLIC_CONTENT_API_URL` in the root `.env` to the Worker origin; use `http://localhost:8787` locally. Run `npm run content-worker:dev` and `npm run dev` in separate terminals.

The local Worker caches Airtable responses for one week (with the sole exception of the Sponsor data, which is only cached for one hour to avoid the caching of expired image URLs for the logos) to reduce API calls during development. The deployed Worker uses a one-day cache by default. Airtable changes appear after the cached response expires; to show an update immediately, delete or purge the corresponding cached Worker response.

To deploy, set `AIRTABLE_PAT` as a Worker secret and configure the required Airtable base IDs in the Cloudflare dashboard. Then run `npm run content-worker:deploy` from the project root.

`workers/content-api/wrangler.jsonc` sets `keep_vars` to `true`, so deployments preserve dashboard variables such as the base IDs. If a variable is also defined in `wrangler.jsonc`, the value in that file takes precedence.

The implemented policy endpoints are `GET /api/v1/policies/terms-and-conditions`, `GET /api/v1/policies/privacy-policy`, and `GET /api/v1/policies/code-of-conduct`. They read published records from the matching tables in the base configured by `AIRTABLE_POLICIES_BASE_ID`, in display order. Terms and Conditions uses `AIRTABLE_TABLE_NAME` when that variable is set.

The volunteers endpoint, `GET /api/v1/volunteers`, reads the `Volunteers` table in the base configured by `AIRTABLE_VOLUNTEERS_BASE_ID` and maps the `Full name`, `Photo`, `First name`, and `Last name` fields to the volunteer API response. The sponsors endpoint, `GET /api/v1/sponsors`, reads the `Sponsors` table in the base configured by `AIRTABLE_SPONSORS_BASE_ID` and maps `Sponsor`, `Logo`, `Active Status`, `Website Link`, and `Display Order`. All endpoints use the shared `AIRTABLE_PAT`. Set `AIRTABLE_VOLUNTEERS_TABLE_NAME` or `AIRTABLE_SPONSORS_TABLE_NAME` only if a table has a different name.

### Note about changing field names in Airtable tables

The file workers/content-api/src/index.ts, which sets API endpoints for the tables, depends on names of fields in those tables, NOT on the field IDs. The filterByFormula paramter used in index.ts does not support field IDs, so field names are used instead. This means that changing the name of a field in any of the tables will cause the retrieval of that data to break in the index.ts file. If you must change a field name, you will need to change it in the following places in index.ts:

1. The interface for that table (for example: AirtableSponsorRecord for the Sponsors table)
2. The field array for that table (for example: the sponsorFields constant for the Sponsors table)
3. The appropriate field for a table's payload function (for example: toSponsorsPayload() for the Sponsors table)

Please note that you can change the name of the base, since index.ts is using the base ID and not its name, unlike with the fields in that table.

Table names are also used by name, not by table ID. Renaming a table in Airtable breaks the matching request until the new name is used in `workers/content-api/src/index.ts`. If you must change a table name, update it in these places:

1. For `Terms and Conditions`, `Privacy Policy`, or `Code of Conduct`, change the table name in the `policyEndpoints` object. The Terms and Conditions route uses `AIRTABLE_TABLE_NAME` when that variable is set, so also update that value in `workers/content-api/wrangler.jsonc` and in the deployed Worker variables. Changing only `policyEndpoints` is not enough while `AIRTABLE_TABLE_NAME` still holds the old name.
2. For `Volunteers`, `Sponsors`, or `Program Status`, change the default table name in that table's fetch function (`fetchVolunteerRecords`, `fetchSponsorRecords`, or `fetchProgramStatusRecords`).
3. If the matching table-name variable is set (`AIRTABLE_VOLUNTEERS_TABLE_NAME`, `AIRTABLE_SPONSORS_TABLE_NAME`, or `AIRTABLE_PROGRAM_STATUS_TABLE_NAME`), update that variable in `workers/content-api/.dev.vars` and in the deployed Worker variables. The fetch function uses the variable when it is set, and falls back to the default name only when it is not.

The API URL is built from the base ID and the table name. The base name is not part of that URL, so renaming a base does not require a change in `index.ts` or in `.dev.vars`, as long as the base ID stays the same. Locally those IDs come from `.dev.vars`. The deployed Worker uses the same base ID variables configured for the Worker.
