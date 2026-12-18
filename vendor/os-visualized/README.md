# OS Visualized

This directory contains the deployed browser assets for [OS Visualized](https://os-visualized.vercel.app/) by Dilum Sanjaya, captured on 2026-12-18. See [NOTICE.txt](NOTICE.txt) for credit, component licenses and the unresolved course redistribution permission.

| Local file | Original asset | Original SHA-256 |
| --- | --- | --- |
| `course.js` | [index-uS-JAehF.js](https://os-visualized.vercel.app/assets/index-uS-JAehF.js) | `3ebf6eb6c1cdd29fd437180cd8a5d6ef457a7f87700450845384ba1821a6385e` |
| `course.css` | [index-D0qQcm8l.css](https://os-visualized.vercel.app/assets/index-D0qQcm8l.css) | `e82dcd9c16c12615ac3f3cb3324bdf326430443163413ae71b43fc86f5e1c2a5` |

The JavaScript bundle, 21 translation modules and seven Inter subsets retain their original contents. The stylesheet uses relative font paths so Vite can resolve the files. The [Codevizli theme](../../src/os/course.css) overrides the course stylesheet using CSS cascade layers. The readable integration code lives in [src/os](../../src/os). To update the course, review the changed scripts, refresh the referenced files and [lesson index](../../src/os/catalog.ts) together, and run `npm test` and `npm run build`.

## Verification

REA launched Chrome in temporary profiles, navigated to the pages below and captured the rendered result. These are session evidence IDs for the observed views. The captures do not establish source ownership or exact equivalence of every transition.

| View | REA evidence |
| --- | --- |
| Reference site at 1440 × 980 | `ev_ea1ff40a930f267a0651b7c31966dfb87c1d878d9137046b7528395814bd7fce` |
| Local development build at 1440 × 980 | `ev_1a6db11feb16ac0668b09eaa39125718206891679eb24cecddacfb1dbc915a66` |
| Local production build at 390 × 844, paging step 3 | `ev_b81e5e06c91d672f3170dcc198bd13396b0b15778c16f1b9b9a8f5a0548a1ec7` |

Separate browser checks visited all 384 step routes in the production build with reduced motion, checking the selected step and presence of the SVG stage. Interactive checks covered search, next, keyboard navigation, completion, resume, theme, French translation and the route back to Codevizli.
