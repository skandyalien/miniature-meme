# Brain Pathways 3D

By **SKÆNDY**. © 2026 All rights reserved (see `LICENSE`).

An interactive 3D atlas of 22 neurotransmitter systems, addiction systems and named
circuits, with 165 psychiatric medications mapped to the pathways they act on.

- **Neurotransmitters**: dopamine, acetylcholine, serotonin, noradrenaline, GABA,
  glutamate, histamine, orexin, glycine, oxytocin & vasopressin and the HPA axis
- **Addiction**: the three-stage addiction cycle, alcohol, nicotine, stimulants,
  opioids, sedatives & hypnotics, endocannabinoid and psychedelics & dissociatives
- **Named circuits**: Papez, Yakovlev, the hippocampal trisynaptic circuit, the fear
  and septohippocampal circuits, basal ganglia direct / indirect / hyperdirect
  pathways, the dentato-rubro-thalamic tract, Alexander's five cortico-striato-
  thalamo-cortical loops and the default mode, salience and executive networks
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
