# EconHub

Economics Beyond the Classroom. EconHub is a React, TypeScript, Vite, and Tailwind frontend for Nigerian university Economics students.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The catalog includes illustrative 100–400-level course outlines and two original introductory lessons. The market equilibrium lesson links to a maize market experiment in EconLab and a five-question EconPrep quiz. The dashboard stores preferences, lesson completion, and the latest quiz score in the current browser. EconPulse, EconConnect, and EconLibrary are previews.

- `src/pages/` contains the public, learning, and student views.
- `src/layouts/` and `src/components/` contain the shared navigation and UI.
- `src/data/` maps universities to configurable courses and academic levels.
- `src/services/student.ts` contains the browser storage adapter for student preferences.
- `src/styles.css` contains shared tokens, components, and responsive layouts.

Hash-based routes allow direct links on static hosting. Authentication, course enrollment, cross-device progress sync, and live economic data remain later-phase work.
