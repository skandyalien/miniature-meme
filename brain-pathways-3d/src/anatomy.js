// MNI152 coordinates (mm, right hemisphere for paired nuclei). Approximate, for teaching.
export const MNI = {
  VTA: [4, -16, -12], SNc: [10, -18, -11], SNr: [13, -13, -13], DRN: [0, -29, -15], MRN: [0, -31, -25], CRN: [0, -40, -50], AP: [0, -46, -48],
  LC: [5, -37, -25], LTN: [5, -40, -52], PPT: [9, -29, -17], LDT: [4, -35, -21], PAG: [2, -31, -6], LPB: [9, -38, -30],
  Arc: [2, -6, -14], ME: [0, -3, -20], Pit: [0, 1, -34], Hyp: [5, -5, -9], TMN: [5, -11, -13], LH: [9, -7, -9], VLPO: [5, 6, -11],
  ZI: [11, -16, -2], MPOA: [3, 4, -7], A11: [4, -14, -4], SCN: [3, 2, -13],
  NAc: [10, 12, -8], Caud: [13, 15, 10], Put: [25, 3, 2], ChI: [21, 8, 4], GP: [19, -4, -1], OT: [16, 8, -14],
  Amyg: [23, -4, -20], Hipp: [28, -22, -12], NBM: [17, -3, -9], MS: [2, 9, 2], Thal: [11, -18, 7], TRN: [20, -15, 8],
  DLPFC: [42, 30, 30], VMPFC: [6, 46, -12], ACC: [5, 32, 20], CxI: [46, 18, 26], Par: [36, -50, 52], Occ: [16, -92, 4],
  Temp: [58, -20, -8], Cbl: [28, -70, -36], DCN: [15, -57, -34], SC: [0, -47, -80]
};
export const EXTRA_NODES = {
  SCN: { s: 'SCN', n: 'Suprachiasmatic nucleus', d: 'The master circadian clock above the optic chiasm; MT1/MT2 melatonin receptors here reset the body clock.' }
};

// Structure catalogue. mesh: id in brain.json; ell: [[centre mm], [radii mm]] (mirrored if m:1); tube: points in mm.
export const GROUPS = ['Cerebrum', 'Basal ganglia', 'Limbic', 'Diencephalon', 'Brainstem', 'Cerebellum', 'White matter and CSF', 'Key nuclei'];
export const STRUCTURES = [
  { id: 'ctx_frontal', g: 'Cerebrum', name: 'Frontal lobe', col: '#7C9CFF', v: 50, cut: 1, d: 'Executive function, planning, motor control, personality and expressive language (Broca). Prefrontal dysfunction underlies negative and cognitive symptoms; frontal lesions cause disinhibition or apathy.' },
  { id: 'ctx_parietal', g: 'Cerebrum', name: 'Parietal lobe', col: '#B39DFF', v: 50, cut: 1, d: 'Somatosensation, spatial attention and praxis. Non-dominant lesions cause neglect; dominant lesions cause Gerstmann syndrome.' },
  { id: 'ctx_temporal', g: 'Cerebrum', name: 'Temporal lobe', col: '#4FD8C8', v: 50, cut: 1, d: 'Hearing, language comprehension (Wernicke), memory and emotion. Temporal lobe epilepsy can present with déjà vu, fear, or psychosis.' },
  { id: 'ctx_occipital', g: 'Cerebrum', name: 'Occipital lobe', col: '#7DD3FC', v: 50, cut: 1, d: 'Visual processing. Occipital lesions or seizures can cause visual hallucinations and field defects.' },
  { id: 'ctx_insula', g: 'Cerebrum', name: 'Insula', col: '#FFB86B', v: 55, cut: 1, d: 'Interoception, disgust, pain and craving. Implicated in addiction, anxiety and somatic symptom disorders.' },
  { id: 'ctx_limbic', g: 'Cerebrum', name: 'Cingulate and parahippocampal cortex', col: '#FF7EB6', v: 55, cut: 1, d: 'The limbic lobe: emotion, motivation, error monitoring and memory. The subgenual cingulate (area 25) is overactive in depression and is a DBS target.' },
  { id: 'caud', g: 'Basal ganglia', name: 'Caudate nucleus', col: '#60A5FA', v: 42, d: 'Associative striatum in cognitive and OCD circuits (CSTC loop). Atrophies early in Huntington\'s disease, giving “box-car” ventricles.' },
  { id: 'put', g: 'Basal ganglia', name: 'Putamen', col: '#38BDF8', v: 42, d: 'Motor striatum; loses dopamine earliest in Parkinson\'s disease. Affected in Wilson\'s disease.' },
  { id: 'pall', g: 'Basal ganglia', name: 'Globus pallidus', col: '#818CF8', v: 42, d: 'Basal ganglia output (GPi) and relay (GPe). Bilateral lesions follow carbon monoxide poisoning; GPi is a DBS target.' },
  { id: 'acc', g: 'Basal ganglia', name: 'Nucleus accumbens', col: '#F472B6', v: 50, d: 'Ventral striatum: reward, motivation and addiction. The main target of mesolimbic dopamine.' },
  { id: 'sn', g: 'Basal ganglia', name: 'Substantia nigra', col: '#CBD5E1', v: 60, d: 'Pars compacta: pigmented dopamine neurons lost in Parkinson\'s disease. Pars reticulata: GABAergic basal ganglia output.' },
  { id: 'hipp', g: 'Limbic', name: 'Hippocampus', col: '#FDA4AF', v: 45, d: 'Memory consolidation and context; brakes the HPA axis. Atrophies in Alzheimer\'s disease and with chronic stress or depression.' },
  { id: 'amyg', g: 'Limbic', name: 'Amygdala', col: '#FB7185', v: 50, d: 'Threat detection, fear learning and emotional salience. Hyperactive in PTSD and anxiety; bilateral damage causes Klüver–Bucy syndrome.' },
  { id: 'thal', g: 'Diencephalon', name: 'Thalamus', col: '#5EEAD4', v: 40, d: 'Relay and gating of sensory, motor and limbic information. Mediodorsal and anterior nuclei are damaged in Wernicke–Korsakoff syndrome.' },
  { id: 'hypo', g: 'Diencephalon', name: 'Hypothalamus', col: '#FCD34D', v: 55, ell: [[0, -5, -11], [7, 8, 6]], d: 'Homeostasis: HPA axis (CRH), appetite, temperature, sleep and sexual behaviour. Hosts orexin and histamine neurons; source of NMS hyperthermia.' },
  { id: 'pit', g: 'Diencephalon', name: 'Pituitary gland', col: '#FBBF24', v: 60, ell: [[0, 1, -34], [6, 5, 4.5]], tube: [[0, -3, -18], [0, -1, -26], [0, 0, -31]], d: 'Anterior lobe releases prolactin (held back by dopamine via D2), ACTH, TSH, GH and gonadotrophins. Antipsychotic D2 blockade raises prolactin.' },
  { id: 'pineal', g: 'Diencephalon', name: 'Pineal gland', col: '#A3E635', v: 60, ell: [[0, -31, 2], [3, 4, 3]], d: 'Secretes melatonin at night under SCN control. Agomelatine, ramelteon and tasimelteon act on MT1/MT2 receptors.' },
  { id: 'mamm', g: 'Diencephalon', name: 'Mammillary bodies', col: '#FDE047', v: 60, ell: [[3, -10, -14], [2.6, 2.6, 2.6]], m: 1, d: 'Part of the Papez memory circuit. Atrophy is characteristic of Wernicke–Korsakoff syndrome (thiamine deficiency).' },
  { id: 'midbrain', g: 'Brainstem', name: 'Midbrain', col: '#FCA5A5', v: 45, d: 'Contains the VTA, substantia nigra, dorsal raphe, periaqueductal grey, red nucleus and oculomotor nuclei — origin of most dopamine pathways.' },
  { id: 'pons', g: 'Brainstem', name: 'Pons', col: '#F9A8D4', v: 45, d: 'Contains the locus coeruleus, raphe nuclei and REM-sleep generators. Rapid correction of hyponatraemia can cause central pontine myelinolysis.' },
  { id: 'medulla', g: 'Brainstem', name: 'Medulla oblongata', col: '#FDBA74', v: 45, d: 'Vital cardiorespiratory centres, the area postrema (vomiting) and nucleus tractus solitarius. Opioid and sedative overdose depress respiration here.' },
  { id: 'spinal', g: 'Brainstem', name: 'Spinal cord (upper)', col: '#FDE68A', v: 45, tube: [[0, -44, -58], [0, -46, -75], [0, -48, -100]], r: 5.5, d: 'Receives descending serotonin and noradrenaline pain-control pathways — why SNRIs and TCAs relieve neuropathic pain.' },
  { id: 'cereb', g: 'Cerebellum', name: 'Cerebellum', col: '#C4B5FD', v: 45, cut: 1, d: 'Coordination, timing and motor learning, plus cognitive–affective functions (Schmahmann syndrome). Alcohol damages the vermis; lithium toxicity causes ataxia.' },
  { id: 'cc', g: 'White matter and CSF', name: 'Corpus callosum', col: '#E2E8F0', v: 35, d: 'Connects the two hemispheres. Marchiafava–Bignami disease (alcohol) causes callosal demyelination; agenesis is linked to neurodevelopmental disorders.' },
  { id: 'latv', g: 'White matter and CSF', name: 'Lateral ventricles', col: '#22D3EE', v: 35, d: 'CSF-filled cavities. Enlargement is a classic finding in schizophrenia; also in normal-pressure hydrocephalus (dementia, gait, incontinence).' },
  { id: 'v3', g: 'White matter and CSF', name: 'Third ventricle', col: '#06B6D4', v: 40, d: 'Midline cavity between the thalami; widening is reported in schizophrenia and bipolar disorder.' },
  { id: 'v4', g: 'White matter and CSF', name: 'Fourth ventricle', col: '#0EA5E9', v: 40, ell: [[0, -44, -30], [6, 4.5, 7]], d: 'Lies between the pons/medulla and the cerebellum; the area postrema sits in its floor.' },
  { id: 'n_vta', g: 'Key nuclei', name: 'Ventral tegmental area', col: '#FF375F', v: 70, ell: [[4, -16, -12], [3, 3, 2.5]], m: 1, d: 'A10 dopamine neurons: origin of the mesolimbic and mesocortical pathways.' },
  { id: 'n_rn', g: 'Key nuclei', name: 'Red nucleus', col: '#EF4444', v: 65, ell: [[5, -20, -8], [3, 3, 3]], m: 1, d: 'Motor coordination relay in the midbrain; lesions cause rubral (Holmes) tremor.' },
  { id: 'n_stn', g: 'Key nuclei', name: 'Subthalamic nucleus', col: '#F59E0B', v: 65, ell: [[11, -13, -5], [3, 4, 2]], m: 1, d: 'Excitatory hub of the indirect pathway. Lesions cause hemiballismus; it is the main DBS target in Parkinson\'s disease.' },
  { id: 'n_lc', g: 'Key nuclei', name: 'Locus coeruleus', col: '#3B82F6', v: 70, ell: [[5, -37, -25], [1.6, 2, 4]], m: 1, d: 'The brain\'s main noradrenaline source. Overactive in opioid withdrawal and PTSD; affected early in Alzheimer\'s and Parkinson\'s disease.' },
  { id: 'n_drn', g: 'Key nuclei', name: 'Dorsal raphe nucleus', col: '#A855F7', v: 70, ell: [[0, -29, -15], [2, 3, 4]], d: 'Largest serotonin nucleus; its 5-HT1A autoreceptors explain the delayed onset of SSRI benefit.' },
  { id: 'n_nbm', g: 'Key nuclei', name: 'Nucleus basalis of Meynert', col: '#14B8A6', v: 65, ell: [[17, -3, -9], [5, 3, 2]], m: 1, d: 'Cholinergic supply to the cortex; degenerates early in Alzheimer\'s disease.' },
  { id: 'n_scn', g: 'Key nuclei', name: 'Suprachiasmatic nucleus', col: '#EAB308', v: 70, ell: [[2, 2, -13], [1.6, 1.6, 1.6]], m: 1, d: 'Master circadian clock; target of melatonin agonists.' },
  { id: 'n_hb', g: 'Key nuclei', name: 'Habenula', col: '#EC4899', v: 70, ell: [[3, -24, 2], [1.6, 2, 1.6]], m: 1, d: 'Anti-reward hub that suppresses dopamine and serotonin neurons. Lateral habenula bursting is linked to depression and is reduced by ketamine.' }
];
