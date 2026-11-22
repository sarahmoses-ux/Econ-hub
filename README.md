# EconHub

Economics Beyond the Classroom. EconHub is a React, TypeScript, Vite, and Tailwind frontend for Nigerian university Economics students.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The catalog includes illustrative 100–400-level course outlines and two original introductory lessons. The market equilibrium lesson links to a maize market experiment in EconLab and a five-question EconPrep quiz. On the hosted site, the dashboard saves preferences, lesson completion, and the latest quiz score to each signed-in account. The local preview uses browser storage. EconPulse has six interactive fictional data series. EconConnect contains sample discussions and a study-group exercise. The profile shows saved progress and settings and can import previous browser data.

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
