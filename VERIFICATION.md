# Validation — v0.1.1

- 6 Python tests passed: fixed 16-channel/8× shapes, reconstructed pixel dimensions, strict input validation, absence of MODEL/format inputs, allocation limits and requested allocation shape. The tensor allocator is mocked; no GPU execution is claimed.
- 7 JavaScript tests passed: exact ratios and dimension alignment across presets/budgets, MP conversion, infeasible custom ratios, state round trips, native widget height reservation, hidden backing editor hit area and removal cleanup.
- JavaScript syntax checks passed for native integration, UI and curve modules.
- Browser checked the actual packaged shadow-DOM component, not a separate mockup: MP editing, batch editing, alignment changes, custom 9:16 ratio, keyboard resize and persisted settings after reload. No browser console errors were observed. Narrow-screen geometry did not overflow the viewport.
- Native widget integration uses simulated ComfyUI hooks. No live ComfyUI sampler/VAE run was performed in this workspace. Test installation with a compatible sampler and matching VAE.
- The development server is excluded from the installation ZIP.

The v0.1.1 update removes the MODEL input and uses the original Ausboss default (16 channels, 8×). The visual controls are unchanged. Python and JavaScript regression tests were rerun.
