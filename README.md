# Tampa Fly Combo Builder — private product-development preview

This static site is self-contained at dist/index.html. Run npm install and npm run build to regenerate. No plaintext wholesale costs or sale history are included; the manager cost payload is encrypted. This is not a live POS or order system.

## Pricing
All 122 active SKUs have exact System ID matches to the Lightspeed December 3, 2026 item-listing export (Price field, not MSRP). The December 23 inventory metrics export provides Tampa prices for 18 of those SKUs; these take precedence. The remaining 104 use the December 3 listing. Every pairing shows both listed component prices and total, suggested combo price, and savings. For three pairings where the target bundle price was higher than the listed total, no bundle discount is offered; the lower listed total is shown. All other previously calculated bundle prices are unchanged. Inventory remains the December 21–23 quantity snapshot.

## 3D modeling
src/reference-keys.js maps SKU names to reference photos and model/finish settings. Reels have centered sculpted 3D geometry representing the distinct front and rear, machined ports, rim, hubs, crank, and drag hardware. Rods use family-specific construction and grip profiles. Photos are separate references and may show another size or manufacturing generation. Geometry and dimensions are estimates, not manufacturer CAD. For a customer-facing launch, confirm fit, listed prices, and availability, and obtain photos/measurements or manufacturer-approved model assets.

Component transitions are sequential: one mounted mesh group per part, outgoing clears before incoming attaches, and the most recent requested selection wins. Reduced-motion users receive immediate swaps.

## Standalone repository

This is the current, December 25, 2026 version of the Tampa Fly Combo Builder, migrated from the managed ChatGPT Site source (commit `a8c35dff6df7aea4fe0fdc5f2c969d40ca14f3f8`). It has no dependency on BayGame, FishGame or other game repositories. The older Site remains running independently; changes pushed here do not automatically publish to it.

Requirements: Node.js 20+ and npm. Start from the repository root:

```sh
npm ci
npm run build
python -m http.server 8080 --directory dist
```

Then open http://localhost:8080 in your browser. The build creates the self-contained `dist/index.html`. Deploy `dist/` to a static host. The current public repository includes the catalog/quote snapshot, reference assets, rod/reel geometry, 3D inspection tour, spec cards, and encrypted manager-cost payload. The generated dist and dependencies are excluded from Git because they are reproducible.

Manager mode derives an AES-GCM decryption key from the manager code using PBKDF2. The code is not included in source; the original code continues to work with the unchanged encrypted payload. The encrypted payload is not a substitute for proper server-side authentication; do not store plaintext costs or passphrases in this public repo. For production customer-facing deployment, use authenticated server-side pricing, verify MAP and compatibility, and refresh inventory/price data from the POS. The catalog is a historical snapshot, not real-time stock.

Selected original V2 pricing code is in `legacy/v2-pricing/` for reference only. Its direct-price calculation requires a private inventory source that is excluded from Git. The original raw inventory, spreadsheets, and reports have not been moved to GitHub.
