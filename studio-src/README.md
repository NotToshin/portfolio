# Toshin Studio

A React and TypeScript project editor for the portfolio. It runs at /studio alongside the public Next.js app. Build from studio-src with Node.js 24, `npm ci` and `npm run build -- ../public/studio-assets ../studio-private`. Only fonts and styles are public. The authenticated Next.js route serves the HTML and script.

Sign-in derives a signing key using scrypt. Only the Ed25519 public verification key and a random salt live in the repository. Use a strong unique password. Rotate by piping email and password on separate lines through standard input to `node scripts/studio-key.mjs` in the portfolio checkout, then redeploy the new verifier. Keep credentials out of shell history. Rotation invalidates existing sessions.

## Workflow

1. Sign in to /studio, click New project and add your title, category and description. Change the suggested URL before publishing if needed. Existing post URLs are fixed. Add role, year, technology, outcome and a cover as desired. The cover is compressed locally. Add alt text when uploading. Add photos accepts multiple images. Edit their step labels, descriptions and order before publishing. The cover becomes Overview.
2. Drafts save automatically to browser local storage. This is a single-owner editor. Use a trusted device. Avoid sensitive content. Clearing site data removes drafts. Sign out when finished. The session lasts eight hours. Signing in grants editor access only.
3. Publish with a short-lived fine-grained GitHub token restricted to NotToshin/portfolio and Contents read and write. Keep it private. Use only the trusted production studio. The browser submits it directly to api.github.com for that operation. Studio does not persist credentials. For edits without a new upload, you can instead copy the catalog from the publish dialog and review and commit it in GitHub.
4. A non-forced Git reference update publishes the catalog and any new images in a single commit on main. The site deploys through Vercel. Check the commit if a deployment stalls. Reload after deployment before using another tab. Unpublish removes an ordinary project from Work and keeps a local draft. Public Git history and past uploads remain accessible. OIKKO and Pixel Toshin have dedicated routes and only their listing cards can be edited.

## Tests

In the portfolio checkout run npm run build and npm start -- -p 3040, then run node scripts/studio.mjs with email and password supplied as two lines on standard input. The browser test uses a mocked GitHub transport and never writes to a remote repository.
