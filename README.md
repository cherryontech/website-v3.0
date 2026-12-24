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

### Updating the content API

**Airtable content edits** normally require no deployment. The Worker caches responses for one day in production by default and one week locally. Sponsor responses are cached for one hour in both environments because logo URLs expire.

**Worker code changes** require a separate Worker deployment. Publishing the website does not deploy the API. Run the following steps from the project root.

1. Start from the latest shared branch and check that your working tree contains only the Worker changes you intend to deploy. Wrangler deploys local files, including uncommitted edits.
2. If the updated API must stop serving previously cached responses immediately, increment `CACHE_VERSION` in `workers/content-api/src/cache.ts` (for example, from `'2'` to `'3'`). This also works for urgent Airtable edits. Check the latest version before choosing a new value and include the change in your PR so teammates do not reuse an old key. Skip this step if cached responses can expire normally.
3. Run `npm test -- --run workers/content-api/src/index.test.ts` and `npm run content-worker:deploy -- --dry-run`. The dry run checks the Worker bundle without publishing it.
4. Confirm that `AIRTABLE_PAT` is configured as a Worker secret and the required base IDs are set in the Cloudflare dashboard for `cherryontech-content-api`. Run `npm run content-worker:deploy` and confirm the deployment in Cloudflare.
5. Open the affected endpoint on the deployed Worker, such as `/api/v1/program-status`. In DevTools, open **Network**, enable **Disable cache**, and reload. Select the API request and open **Headers → Response Headers**. Check that `X-Cache-Version` matches `CACHE_VERSION` in `workers/content-api/src/cache.ts`.
6. Verify the HTTP status, the expected JSON values, and the affected website page. Both fresh and cached responses report the active cache version. The header alone does not identify a specific deployment or confirm that Airtable was queried.

Changing `CACHE_VERSION` gives **all six endpoints** new cache keys. Each endpoint fetches fresh data on its next cache miss. Deploying without changing the version can reuse old responses. Browser cache controls only bypass the browser cache, and adding `?v=...` to the public URL has no effect on the Worker's cache key.

`workers/content-api/wrangler.jsonc` sets `keep_vars` to `true`, so deployments preserve dashboard variables such as the base IDs. If a variable is also defined in `wrangler.jsonc`, the value in that file takes precedence.

### Airtable tables

Each endpoint uses the default table name below unless its optional table variable is set. If you rename a table, set the corresponding variable in `workers/content-api/.dev.vars` locally and in the Cloudflare dashboard for the deployed Worker. Renaming a base requires no changes as long as its ID stays the same.

| GET endpoint                            | Default table        | Optional table variable                    |
| --------------------------------------- | -------------------- | ------------------------------------------ |
| `/api/v1/policies/terms-and-conditions` | Terms and Conditions | `AIRTABLE_TERMS_AND_CONDITIONS_TABLE_NAME` |
| `/api/v1/policies/privacy-policy`       | Privacy Policy       | `AIRTABLE_PRIVACY_POLICY_TABLE_NAME`       |
| `/api/v1/policies/code-of-conduct`      | Code of Conduct      | `AIRTABLE_CODE_OF_CONDUCT_TABLE_NAME`      |
| `/api/v1/volunteers`                    | Volunteers           | `AIRTABLE_VOLUNTEERS_TABLE_NAME`           |
| `/api/v1/sponsors`                      | Sponsors             | `AIRTABLE_SPONSORS_TABLE_NAME`             |
| `/api/v1/program-status`                | Program Status       | `AIRTABLE_PROGRAM_STATUS_TABLE_NAME`       |

If you previously set `AIRTABLE_TABLE_NAME` to a custom name, copy its value to `AIRTABLE_TERMS_AND_CONDITIONS_TABLE_NAME` before deploying. The default name needs no override. Remove the old variable after the new Worker is deployed.

The three policy endpoints share `AIRTABLE_POLICIES_BASE_ID` and return published records in display order. Program Status uses `AIRTABLE_PROGRAM_STATUS_BASE_ID`.

The volunteers endpoint, `GET /api/v1/volunteers`, reads the `Volunteers` table in the base configured by `AIRTABLE_VOLUNTEERS_BASE_ID` and maps the `Full name`, `Photo`, `First name`, `Last name`, `Volunteer Type`, and `Focus` fields to the volunteer API response. The sponsors endpoint, `GET /api/v1/sponsors`, reads the `Sponsors` table in the base configured by `AIRTABLE_SPONSORS_BASE_ID` and maps `Sponsor`, `Logo`, `Active Status`, `Website Link`, and `Display Order`. All endpoints use the shared `AIRTABLE_PAT`.

### Worker source files

Under `workers/content-api/src/`, `index.ts` routes requests and checks the required environment variables. Each route owns its Airtable fields and the format of its API response.

| File                       | Responsibility                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `routes/policies.ts`       | Terms and Conditions, Privacy Policy, and Code of Conduct, including publication filters and display order |
| `routes/volunteers.ts`     | Volunteer names, photos, and volunteer type                                                                |
| `routes/sponsors.ts`       | Sponsor IDs, logos, links, status, and display order                                                       |
| `routes/program-status.ts` | Program status and date formatting                                                                         |
| `airtable.ts`              | Authenticated Airtable requests and pagination                                                             |
| `cache.ts`                 | Cache keys, expiration, and replacement of old sponsor responses                                           |
| `response.ts`              | JSON responses, errors, and CORS                                                                           |
| `types.ts`                 | Shared environment, data source, and route types                                                           |

### Renaming Airtable fields

The Worker requests fields by name. When you rename a field, update the record interface, field list, and response mapping in the corresponding route file. Keep the JSON property names used by the website stable.

For policy fields, also check the `filterByFormula` expression and the local publication check for `Published`, and the Airtable sort parameter for `Display Order`. The formula requires field names.

Run `npm test -- --run workers/content-api/src/index.test.ts` from the project root to verify the API with mocked Airtable responses. Check the renamed fields against the actual table before deploying.
