# Tampa Fishing Outfitters — fly combo configurator (Three.js POC, version 2)

## Quick start
- Open **Tampa_Fly_3D_Configurator.html** in a modern browser with hardware/WebGL2 support. The file is fully self-contained and does not require a CDN, Internet access, or a server. It contains a sanitized catalog and precomputed bundle quotes, not wholesale costs.
- For development or server-side quotes, unzip this project and run `npm start` (Node 20+). Open http://localhost:4173. Built assets are included, so a dependency install is not required merely to run the server. To rebuild the source, run `npm install` then `npm run build`. `npm test` runs pricing tests.

## User experience
- Weight selector (3–12wt); 40 curated starting presets; customer can change rods/reels, with the reel list restricted to matching weights.
- Three.js meshes model an assembled rod, guides, cork grip, reel seat and family-specific fly reel with genuine cutouts, bevels, spool and drag hardware, including moving spool and component swap animation. Full view, handle detail, turntable, drag/orbit, zoom. Selected components show family notes and reference links. The offline chooser also shows the prospective bundle price for each compatible swap.
- Exact System IDs, product names, size, snapshot availability, dynamically changing combo quote and verified current shelf savings when available. Copy/download a build to show staff.
- Responsive mobile layout, reduced-motion preference handling, quote request race protection and fallback for a browser without WebGL.

## Data and pricing
- `private/inventory.json` is a complete extracted snapshot from the earlier Tampa outfit builder: 79 rod variants, 64 reel variants, 120 fly-line variants, 5 factory outfits and 40 presets, with names, costs, current prices where available, historical reference prices, stock, weights, sales inactivity, and ID provenance. It was derived from the Dec 21 and Dec 23, 2026 inventory reports, and corrected sales data. It is **internal business data, not for the public web root**.
- Customer catalog contains the 68 rod and 54 reel variants with positive reported stock, an identified System ID, and a weight range. Unidentified items and the unconfirmed reel range remain in the private inventory for later review. No live POS connection yet.
- `server/pricing.mjs` enforces type, System ID, stock and weight compatibility. Target minimum gross margin is 20%. Cost is converted to cents; price is rounded upward to the next $10 ending in .99, preserving the floor. This replicates the preset method. Verified current retail is the sum of both component shelf prices **only when both are known**. Historic prices are not substitutes. If the suggested offer is at or above known shelf price, the UI directs the customer to ask in store rather than showing a deal.
- The offline HTML uses the same quote function at build time to produce a price matrix. No raw item costs are shipped in the HTML; a determined user might still infer approximate costs from quoted prices, so keep this demo for review.
- The server version recalculates the quote on request at `GET /api/quote?rod=SYSTEM_ID&reel=SYSTEM_ID` and only returns the customer price and availability. API routes serve a sanitized catalog/quotes; private JSON isn't served. A price cannot be booked or purchased in this POC.
- Fly line, leaders, backing, and flies are excluded from the displayed combo quote in this initial POC. Inventory for line is present in the source so a later pass can support fully rigged combos.

## Codex development handoff
1. **Model asset registry:** replace the code-generated geometry with GLB/glTF product variants. Create a registry keyed by Lightspeed System ID for each individual SKU. Use the same canonical rod/reel coordinate frame. Anchor the rod to reel seat at `MOUNT_X` in `src/app.js`, and reel to same mounting coordinate. Define reel foot and rod seat attachment nodes in each asset; align by these rather than hardcoded offsets. Normalize nonuniform scales and textures. Keep generic models as fallback. Models are illustrative; do not represent generics as exact items. Version 2 introduces reference-informed family profiles in src/profiles.js; use MODEL_REFERENCES.md for the reference ledger.
2. **Data / POS integration:** use Lightspeed exports or authorized API to update ID, description, current retail, available quantity, category, manufacturer model, weight, line/backing capacity, MAP rules, photos/models, and per-SKU retail constraints. Review exact model/weight matches manually before launch, especially older or abbreviated model names.
3. **Pricing service:** move all cost, margin, discounts and MAP logic into the authenticated backend for production. Calculate current availability and pricing on each quote. Configurable target margin band around 18–25%, with approved minimum and price rounding; cap promotion where current retail or MAP would conflict and require staff approval for exceptions. No below-cost quote. Do not publish private datasets or expose costs, margin, or historical sale references in the customer payload.
4. **Customer flow:** add ready-to-fish option with compatible fly line and cost/price allowances from actual stock, save configuration, store-pickup lead or authorized checkout. Reserve inventory and finalize prices server side. Track builder sessions and completed conversions. Make the customer-facing savings comparison only against verified current regular retail.
5. **Testing / deployment:** test on actual mobile phones and desktop GPU browsers, accessibility, asset performance and fast swaps; deploy only after pricing, map, availability and model fit checks. The local server binds to localhost, not a public host.

## Source layout
- src/index.html — page and data injection template
- src/style.css — responsive UI styling
- src/app.js — customer UI and 3D scene/animation, component modeling functions
- src/profiles.js — rod/reel visual profile registry and source links
- MODEL_REFERENCES.md — reference ledger and fidelity limits
- server/pricing.mjs — authoritative pricing and sanitized catalog
- server.mjs — local server, exact allowed public routes
- build.mjs — embeds standalone public quote matrix and bundles Three.js
- private/inventory.json — internal snapshot; never host publicly
- public/ — generated server frontend files
- test-pricing.mjs — independent pricing checks
- THREE-LICENSE.txt — Three.js MIT license
