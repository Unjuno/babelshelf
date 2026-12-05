# Mobile UI and preview runtime guide

## Scope and sources of truth

This directory contains the shared BabelShelf UI and two shells: the device-frame preview (`src/main.tsx` → `src/App.tsx`) and the product PWA (`product/main.tsx`). `src/Prototype.tsx` and its feature modules are real application code used by the product shell; they include canonical local persistence and model/runtime workflows. The preview shell is not a substitute for product acceptance, and preview fixtures are not inference evidence.

Follow the repository [AGENTS.md](../../AGENTS.md) for task execution, data safety, verification and delivery. Use [PRODUCT-SPEC.md](../../docs/PRODUCT-SPEC.md) as the sole accepted product/UI behavior specification, [NEXT-REQUIREMENTS.md](../../NEXT-REQUIREMENTS.md) for current implementation constraints, [ARCHITECTURE.md](../../docs/ARCHITECTURE.md) for module/state ownership, and [REMAINING-GATES.md](../../docs/REMAINING-GATES.md) for release evidence. This file owns only the device-frame preview/runtime constraints below; do not copy product behavior, persistence status or release gates here.

## Protected preview runtime

- Keep the preview composed as `App` → `MobileRuntime` → shared `Prototype`. Keep the product shell at `product/main.tsx`; do not replace either entry point with a standalone page.
- Treat `src/App.tsx`, `src/main.tsx`, `src/styles.css`, `src/mobile/`, `public/assets/iphone/`, `public/assets/android/`, `public/assets/status/`, `vite.config.ts`, `worker/index.js`, and `scripts/prepare-sites-build.mjs` as protected runtime files. Change them only when the task explicitly requires a runtime change; update runtime locks only after verifying that behavior.
- Before previewing or handing off work that touches this directory, run `npm --prefix design/prototype run check:runtime`. Build the product with `npm run build:app`; run the repository quality workflow required by the root guide.
- Preserve `PhoneFrame` → `KeyboardProvider` composition, `StatusBar`, `HomeIndicator`, `KeyboardDock`, platform-specific safe areas and the calibrated iPhone/Pixel 10 device presets. Device chrome belongs to the preview runtime, not app-owned screen markup.
- Keep device-frame assets in their current platform folders. Repair broken asset paths rather than removing frame, keyboard, status indicators or device chrome.

## Mobile interaction contracts

- Read [mobile component contracts](src/mobile/COMPONENTS.md) before changing shared mobile primitives. Use `MobileScroll` for scrollable content, `FlowStack` only for conventional pushed routes, `Carousel` for horizontal collections, and `BottomSheet` for phone-scoped sheets. Keep fixed app chrome and layered composers outside `MobileScroll`.
- Use `KeyboardInput`, `KeyboardTextarea` or `MobileTextField` for text entry. Position keyboard-attached UI from `useKeyboardInsets()`. Dismiss the simulated keyboard before opening navigation, sheets, dialogs or menus; let the shared primitives own their documented dismissal behavior.
- Preserve drag suppression, safe-area behavior, scroll gesture yielding and overlay ordering when changing shared interactions. Do not add a second router, custom horizontal-drag implementation or independent keyboard-height timer where an existing runtime owner provides that behavior.
- Keep the accepted mobile UI and accessibility contract from `PRODUCT-SPEC.md`, including keyboard/screen-reader alternatives to touch gestures. Do not infer physical-device behavior from the frame preview.

## Verification limits

Preview and desktop-browser tests can verify shared UI behavior but do not prove physical iOS/Android behavior, browser storage retention, GPU execution or real-model inference. Use the current release gates and the appropriate device/model evidence; never report a preview fixture as product runtime evidence.
