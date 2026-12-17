# NOVAINT Labs

Next.js 14, TypeScript, Tailwind CSS, Three.js and Web Audio.

## Local development

Run `npm ci` followed by `npm run dev`. Visit [localhost:3000](http://localhost:3000). For a production preview, run `npm run build` and `npm start`.

## Interactive portfolio

The home page runs one meeting-notes experiment on a Three.js terminal. Drag the cabinet to turn it. Start with the orange key or **Try the lab**, then drag or tap a disk. The terminal seats the disk and the camera moves through the glass. Each disk runs a different pixel scene with three scripted outcomes. The browser never sends a transcript to a model.

- Change the transcript and drag the replay bar to inspect when the outcome changes. **Why this result?** reveals the reasoning for the current frame.
- Select **Build the circuit** to install chips in order. Drag each chip to the lit socket, tap it or press Enter. Undo removes the last chip. Printing a draft preserves the partial checklist. Pull down on the printed ticket or activate its download link to save the plan as text.
- **Eject** and Escape reverse the camera and release the disk. Each disk remembers its selection and chip count until the user restarts or leaves the page.
- The desk remains scrollable outside the active program. The inline transcript and slider provide a quick way to inspect the prototype. Reduced motion skips camera movement. A 2D view supports devices without WebGL 2.

Keys 1–4 on the cabinet and keyboard open standalone project demos. Use Escape, the orange key or the close control to return to the experiment. Scrolling away also resumes the experiment. Each case has a shareable link of the form `/#demo-<case-slug>`. Keep program order aligned with `lib/data.ts`.

- `components/terminal/portfolio.tsx` controls the prototype selection, project demos, keyboard commands and contact link.
- `components/approach/use-path.ts` measures the live layout and maps scroll position to the camera, CRT and printout. The CSS custom property `--compact` selects the mobile composition.
- `components/approach/directions.ts` supplies the four prototypes, example outputs, engineering steps and downloaded text. The contact page accepts a validated direction and variant to offer an editable example.
- `components/terminal/cabinet.ts` and `drive.ts` model the terminal, slot and disks. `scene.ts` handles rendering, ray casting and cleanup. `transport.ts` aligns the disk and lens to the real viewport.
- `use-cartridge.ts` handles the native dialog, focus and reversible journey. `travel.ts` shares the timing between both renderers. `foley.ts` synthesizes the optional mechanical effects.
- `program.tsx` hosts the live controls. `world.tsx` paints the four scenes on a pixel grid. `circuits.tsx` handles the interactive board and its keyboard alternative.
- `frame.ts`, `lab-screen.ts`, `display.ts` and `programs.ts` draw the CRT content. `use-machine.ts` manages audio, motion preferences and Canvas 2D fallback.
- `public/terminal.webp` and `public/front.webp` are transparent 1440 × 696 renders for first paint and fallback.
- The pixel supernova in `lib/brand.ts` is also used in `app/icon.svg`. Keep the two paths in sync.

## Contact

The form defaults to preparing a draft in the visitor’s email app. For direct delivery configure `RESEND_API_KEY` and `CONTACT_FROM` (a verified sender) in your server environment and restart. Confirm the destination in `lib/contact.ts` before launch. Never commit credentials.
