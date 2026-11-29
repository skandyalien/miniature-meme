# Brain Pathways 3D

By **SKÆNDY**. © 2026 All rights reserved (see `LICENSE`).

An interactive 3D atlas of 13 neurotransmitter and neuroendocrine systems,
with 165 psychiatric medications mapped to the pathways they act on.

- Dopamine, acetylcholine, serotonin, noradrenaline, GABA, glutamate, histamine,
  orexin, opioid, endocannabinoid, oxytocin & vasopressin, glycine and the HPA axis
- Clinical states (for example Parkinson's disease or opioid withdrawal) show only the
  structures and pathways that are affected
- An animated synapse view for each system
- Exam mode with auto-generated quizzes and flashcards
- Medication search that shows where each drug acts
- Dark and light themes

## Run

```bash
npm install
npm run dev      # local
npm run build    # builds meshes (first time only) + obfuscated production bundle
```

`npm run build` builds the brain meshes from the fsaverage5 cortical surface (nilearn)
and the Hammersmith subcortical atlas (neuroparc). It then bundles the app with Vite
and Three.js, and the app code is obfuscated at build time.

Deploy: Vercel (framework Vite, root `brain-pathways-3d`, output `dist`).

## Data sources

- Cortical surface: FreeSurfer fsaverage5, distributed with nilearn
- Subcortical labels: Hammersmith atlas (Hammers et al.), from neurodata/neuroparc

Educational use only. This is not medical advice.
