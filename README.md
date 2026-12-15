# Toshin B. Azad

Next.js App Router portfolio with Inter, Tailwind CSS, GSAP and Phaser. The home scene uses Dhaka time. Daylight runs from 06:00 to 18:00. A manual theme selection lasts until the next page reload. The header remains mounted during client navigation.

## Development

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. Build with `npm run build` and serve with `npm start -- -p 3010`.

- `npm test` validates the gear library and exercises the motion engine.
- `npm run browser` runs Playwright against the production server. Set URL and CHROMIUM to override the defaults of http://localhost:3010 and /usr/bin/chromium. It writes review screenshots to /tmp.
- `node scripts/city.cjs` regenerates the static skyline layers. The moving sky is in components/Sky.tsx.
- Use /studio to update the Work catalog. Edit app/work/oikko/Tour.tsx for the custom walking tour.
- The résumé is served unchanged from public. The download is public even with the noindex header. The contact action launches the visitor’s email app.
- Pixel Toshin runs in /work/pixel-toshin. Open Settings → Animation preview to inspect poses and directions. Saved favorites and settings persist in localStorage. The active look lives in the root layout until a reload picks another preset. Run node scripts/looks.mjs to rebuild the themed sprite sheets.
- Production uses Vercel’s GitHub integration on main.

## Adding gear

Copy a folder from public/gear to public/gear/your-id. Give item.json a matching unique id. Rebuild to refresh the server-side directory scan. Keep the PNGs beside the manifest. Use public/gear/outfits.json for defaults and presets. Outfit entries map category to id or id:color.

Each transparent PNG is 768 × 1536 pixels. Six 128 × 128 frames run left to right in each row. Keep both feet around (64,124), with a transparent outer border. Rows in order are idle, walking, running, jumping, waving, blinking, sitting, sleeping, talking, falling, getting-up and dancing. Reserve every row even when listing only a subset in animations. Use the matching body frame as the alignment reference. The right-facing image is required. Supply left for asymmetric designs, otherwise the renderer mirrors each frame independently.

- Categories are body, face, hair, tops, bottoms, outerwear, footwear, headwear, accessories, held and effects. Each slot holds one item.
- order sets depth. The body uses 10. Use smaller values for rear items and larger values for front items.
- Each variants entry has name, hex, right, optional left and thumbnail. Thumbnails are cropped transparent PNGs up to 128 × 128.
- excludes lists incompatible IDs. The newest selection wins. fallback points to an item in the same category for unsupported animations or failed loads. Required slots also have defaults.
- masks maps a target category to [x,y,width,height] cleared from every frame before compositing. See cap/item.json.
- Validation checks the declared anchor, sheet layout, alpha, edge clipping, filenames, IDs and references. Check artistic alignment in preview mode. Software cannot infer whether a cuff sits on the intended wrist.

## Project publishing

Open /studio to edit the Work catalog. See [Studio instructions](studio-src/README.md) for draft storage, publication, and rebuilding the bundled assets. The live catalog is public/projects/catalog.json. The application generates project detail pages during the Next.js build.

## Masked paragraph reveal

```tsx
import MaskedBlurParagraph from "./components/MaskedBlurParagraph";

<MaskedBlurParagraph
  text="Your paragraph goes here."
  className="bodycopy"
  delay={0}
  staggerDelay={0.12}
  blurAmount="8px"
/>
```

Use plain text. Timing props are in seconds. The blur accepts a CSS length or a number in pixels. Each instance reveals once when it enters the viewport with a 50px inset, then restores native line wrapping. The résumé groups related entries and gives each its own delay. Long descriptions cap the total stagger at 1.2 seconds. Run `node scripts/reveal.mjs` against the production server on port 3010 to test it.


## Page motion

PageMotion scopes GSAP ScrollTrigger to the current route. The artwork drifts only inside its frame. With reduced motion enabled the page keeps its resting layout and text remains visible. Heading handles the letter animation and MaskedBlurParagraph uses GSAP SplitText for responsive line masks. ProjectArt provides the same artwork and fallback for cards and detail pages.

Keep career data in app/career.ts so the résumé and experience views stay in sync. The original download is separate.

The browser suite includes scripts/pages.mjs for page transitions, scroll entrances and motion preferences. Run scripts/portfolio-flow.mjs to check gestures and session looks. Run scripts/studio.mjs separately with sign-in details as described in the Studio instructions to test the publishing flow with mocked writes.
