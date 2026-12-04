# Deploying the Worklore frontend

This repository builds a static, browser-only prototype. Deployment readiness here means the approved frontend can be built and served; it does not mean production authentication, AI, APIs or company-data security are implemented.

## Build settings

| Setting                                 | Value                                  |
| --------------------------------------- | -------------------------------------- |
| Repository                              | `YeamimHossainSajid/Worklore`          |
| Production branch                       | `main`                                 |
| Base directory                          | Repository root                        |
| Node.js                                 | 24, declared in `.nvmrc` and GitHub CI |
| Clean install                           | `npm ci --ignore-scripts`              |
| Build command                           | `npm run build`                        |
| Publish directory                       | `dist`                                 |
| Runtime secrets / environment variables | None                                   |

The lockfile is committed. Install development dependencies during the build because TypeScript and Vite are build tools. Do not use `--omit=dev` for that step. Only the generated contents of `dist` need hosting; neither `node_modules` nor `dist` belongs in the current Git source tree. Their original versions remain in the preserved original branch and commit history.

## Existing Netlify site

The team's existing public URL is [worklore.netlify.app](https://worklore.netlify.app/). No Netlify/Vercel configuration file existed in the original commit, and no GitHub deployment record or commit status exposed the hosting connection during inspection. Hosting-account settings and whether continuous deployment is connected could not be verified from repository access alone. Do not infer that a main push automatically updates this URL.

Post-integration verification on December 4, 2026 confirmed HTTP 200 and public JavaScript/CSS bytes identical to the approved clean build. The updated frontend is being served at that URL. This observation verifies the public build without claiming access to the site's private configuration. See [the verification record](integration-record.md#verified-result).

For a Git-connected Netlify project, confirm the build settings above in the existing project. Netlify supports `.nvmrc` for selecting Node and gives it precedence over the UI Node setting; the file keeps this project's build aligned with its verified Node 24 environment. No domain, environment variable, deploy hook, publish directory or site setting was changed remotely. Sources: [Netlify dependency configuration](https://docs.netlify.com/build/configure-builds/manage-dependencies/), [Vite static deployment guide](https://vite.dev/guide/static-deploy.html#netlify).

If the project uses manual deployment, upload the **contents of a freshly built dist folder** through the existing hosting workflow. Do not upload the repository or the original backup's old build output. Do not deploy the backup branch as the new production version.

## Routing and environment

Worklore uses hash routes such as `/#/workspace?project=proj-alpha&tab=graph`. The route fragment is handled by the browser, so this version needs no server-side SPA rewrite to serve those links. Root-hosted Netlify/custom-domain sites match the current Vite base setting. A future GitHub Pages project-subdirectory deployment would require a deliberate Vite base configuration change; no unrelated Pages deployment workflow has been introduced.

The source does not read runtime environment variables or call an AI/backend service. Never place future secret credentials in frontend code or `VITE_` variables: those values are visible in the browser bundle. Use fictitious sample data, as role switching is a UI demonstration and not authentication. Demo changes persist per browser origin, so localhost and the hosted site have separate state.

## Verification before and after hosting

1. From a clean source checkout, run `npm ci --ignore-scripts` and `npm run check`.
2. Run `npm run preview -- --host 127.0.0.1 --port 4173` to inspect the production output locally. Vite preview is a local preview tool, not a production server.
3. Verify the public deployment's commit/build log, HTTP response and asset requests. Open the landing page and switch themes; enter the workspace and open a graph record, source passage and review detail.
4. Reload a copied workspace hash URL, switch to empty Beta, return to Alpha and confirm role/project scoping. Keep sample reset available for a presentation.
5. Confirm that the public site actually serves the intended new assets before submitting its link. A passing GitHub verification workflow does not itself deploy the site.

The GitHub workflow uses read-only repository permissions and runs tests, TypeScript, formatting and a production build. It contains no hosting tokens or deployment step.
