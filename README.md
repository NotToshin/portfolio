# Toshin Studio

A React and TypeScript project editor for the portfolio. It runs at /studio alongside the public Next.js app. Its separate source tree can be built with Node.js 24, npm ci and npm run build. Copy the contents of dist into the portfolio’s public/studio-assets folder. When building from the studio-src directory in the portfolio, run npm run build -- ../public/studio-assets instead. The studio expects the portfolio’s /projects/catalog.json, /projects images and /people/head.png on the same origin.

## Workflow

1. Open /studio, click New project and add your title, category and description. Change the suggested URL before publishing if needed. Existing post URLs are fixed. Add role, year, technology, outcome and a cover as desired. The cover is compressed locally. Add alt text when uploading.
2. Drafts save automatically to browser local storage. This is a single-owner editor. Use a trusted device. Avoid sensitive content. Clearing site data removes drafts. The editor is public and does not grant repository access.
3. Publish with a short-lived fine-grained GitHub token restricted to NotToshin/portfolio and Contents read and write. Keep it private. Use only the trusted production studio. The browser submits it directly to api.github.com for that operation. Studio does not persist credentials. For edits without a new upload, you can instead copy the catalog from the publish dialog and review and commit it in GitHub.
4. A non-forced Git reference update publishes the catalog and any new cover in a single commit on main. The site deploys through Vercel. Check the commit if a deployment stalls. Reload after deployment before using another tab. Unpublish removes an ordinary project from Work and keeps a local draft. Public Git history and past uploads remain accessible. OIKKO and Pixel Toshin have dedicated routes and only their listing cards can be edited.

## Tests

In the portfolio checkout run npm run build and npm start -- -p 3040, then node scripts/studio.mjs in a second terminal. The browser test uses a mocked GitHub transport and never writes to a remote repository.
