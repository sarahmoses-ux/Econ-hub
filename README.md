# EconHub

Economics Beyond the Classroom. EconHub is a React, TypeScript, Vite, and Tailwind frontend for Nigerian university Economics students.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The catalog includes illustrative 100–400-level course outlines and two original introductory lessons. The market equilibrium lesson links to a maize market experiment in EconLab and a five-question EconPrep quiz. On the hosted site, the dashboard saves preferences, lesson completion, and the latest quiz score to each signed-in account. The local preview uses browser storage. EconPulse fetches 19 published Nigerian indicators from CBN and the World Bank. Market feeds are checked every 15 minutes when requested, and the annual dataset is checked every six hours. Observation dates are shown with each value. EconConnect contains sample discussions and a study-group exercise. The profile shows saved progress and settings and can import previous browser data.

- `src/pages/` contains the public, learning, and student views.
- `src/layouts/` and `src/components/` contain the shared navigation and UI.
- `src/data/` maps universities to configurable courses and academic levels.
- `src/services/student.ts` contains the browser storage adapter for student preferences.
- `src/styles.css` contains shared tokens, components, and responsive layouts.

Hash-based routes allow direct links on static hosting. Authentication, course enrollment, and live economic data remain later-phase work.

## EconLibrary publishing

On the hosted site, the account configured by `ECONHUB_ADMIN_EMAIL` can upload PDFs up to 10 MB. Review the document and its university, level, course, and optional topic before publishing. Administrators can edit those details and unpublish or republish each PDF. Published files and their catalog metadata are stored together in the `LIBRARY_FILES` R2 binding. Anyone with signed-in access to the site can browse published files. University and course tags are catalog filters.

The local Vite preview includes the built-in guide. Shared publishing and downloads use Sites identity and storage. The production build packages the React app and the library API into `dist/server/index.js`.

The Sites gateway provides account identity. The `STUDENT_DB` D1 binding stores account data in tables defined in `drizzle/`.

## Student sign-up and login with MongoDB

The standalone Express server supports passwordless student accounts. The first successful email verification creates the account and opens student setup. Later verification opens the same dashboard. MongoDB stores preferences, lesson completion, and quiz scores.

1. Copy `.env.example` to `.env`. Set `MONGODB_URI` to a reachable MongoDB database, set the SMTP host, credentials and verified sender address, and set a unique `OTP_SECRET` using `openssl rand -hex 32`.
2. Start the API with `npm run server` and Vite with `npm run dev`. Open the exact origin in `APP_ORIGIN` and select **Get Started**. Vite proxies API requests using `ECONHUB_API_URL`.
3. To serve a built app, run `npm run build`, set `APP_ORIGIN` to the browser-facing HTTPS origin, and start `npm run server` behind a TLS reverse proxy. Set `TRUST_PROXY_HOPS` only to the known proxy distance when applicable.

The existing private Sites deployment uses its Sites sign-in, D1 student records, and R2 library. The standalone server uses MongoDB and SMTP. These deployments have separate account records. The shared PDF library is provided by the Sites deployment.
