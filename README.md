# EconHub

Economics Beyond the Classroom. Phase 1 is a React, TypeScript, Vite, and Tailwind frontend for Nigerian university Economics students.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The dashboard uses browser-local student preferences. The catalog includes sample 100–400-level course outlines and an original lesson with worked examples and self-check questions. The sample curriculum is illustrative. EconLab, EconPrep, EconPulse, EconConnect, and EconLibrary are previews.

- `src/pages/` contains the public, learning, and student views.
- `src/layouts/` and `src/components/` contain the shared navigation and UI.
- `src/data/` maps universities to configurable courses and academic levels.
- `src/services/student.ts` contains the browser storage adapter for student preferences.
- `src/styles.css` contains shared tokens, components, and responsive layouts.

Hash-based routes allow direct links on static hosting. Authentication, course enrollment, progress tracking, chart dependencies, and live economic data remain later-phase work.
