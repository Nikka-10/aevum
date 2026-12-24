# AEVUM — Angular luxury watch boutique

Original concept frontend inspired by the animated luxury-watch reference:
https://width-derby-69581914.figma.site/

## Run locally

Install Node.js 20.19+, 22.12+, or 24 (LTS recommended) and open the project folder in VS Code.

```bash
npm ci
npm start
```

Open http://localhost:4200. For a production compile, run `npm run build`.

## Stage 1 — frontend foundation

- Standalone Angular 20 components with lazy-loaded routes.
- Home, Collection, Watch Details, Atelier, Favorites.
- Typed catalog data from an injected WatchService, exposed as RxJS Observables.
- Responsive editorial dark/ivory palette, CSS-based real-time watch face, original AI-generated fictional product imagery.
- Live search, collection filtering, price sorting, dynamic detail routes, interactive dial preview.
- LocalStorage-backed favorites via WishlistService.

The watches, model names, technical specifications and prices are fictional demonstration data.
The live clock is a stylized interactive preview, not a photorealistic replica of the product imagery.

## Next stages (not implemented)

- Laravel REST API and database; replace in-memory catalog with HttpClient.
- JWT registration/login/logout, server-side role checking, Angular auth/role guards and interceptor.
- Customer profile and reservation form, admin CRUD and reservation management.
- Automated tests and GitHub publication.

The initial source includes local Git history but has not been pushed to GitHub. Keep making meaningful commits as you build the rest. No payments or production backend are implemented.
