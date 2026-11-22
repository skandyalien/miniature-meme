/* Shared search for both tabs: spelling-tolerant, understands clinical abbreviations and
   everyday terms, and matches word forms (schizophrenic -> schizophrenia, obsession -> obsessive). */
(function () {
  "use strict";

  // Query word or phrase -> extra terms that also count as a match.
  const SYN = {
    "adhd": ["attention deficit", "hyperactiv"], "add": ["attention deficit"],
    "asd": ["autism", "autistic", "acute stress"], "autistic": ["autism"], "aspergers": ["autism"], "asperger": ["autism"],
    "ptsd": ["post traumatic", "posttraumatic"], "cptsd": ["complex post traumatic", "complex posttraumatic"],
    "ocd": ["obsessive compulsive"], "ocpd": ["obsessive compulsive personality", "anankastia"],
    "gad": ["generalized anxiety"], "mdd": ["depressive"], "mde": ["depressive episode"],
    "depression": ["depressive", "dysthymi"], "depressed": ["depressive"], "low mood": ["depressive"],
    "bpad": ["bipolar"], "manic depression": ["bipolar"], "mania": ["manic", "bipolar"], "hypomania": ["hypomanic", "bipolar"],
    "bpd": ["borderline"], "eupd": ["borderline"], "npd": ["narcissistic"], "aspd": ["antisocial", "dissocial"],
    "psychopathy": ["antisocial", "dissocial"], "sociopathy": ["antisocial", "dissocial"],
    "psychosis": ["psychotic", "schizophren"], "delusions": ["delusion"], "hallucinations": ["hallucinat"],
    "brief psychotic": ["acute and transient", "brief psychotic"], "atpd": ["acute and transient"],
    "dementia": ["dementia", "neurocognitive"], "mci": ["mild neurocognitive"], "alzheimers": ["alzheimer"],
    "intellectual disability": ["intellectual"], "mental retardation": ["intellectual"], "id": ["intellectual"],
    "dyslexia": ["reading", "learning"], "dyscalculia": ["mathematic", "learning"], "dysgraphia": ["written expression", "learning"],
    "stammering": ["fluency", "stuttering"], "stammer": ["fluency", "stuttering"],
    "tics": ["tic disorder", "tourette"], "tourettes": ["tourette"],
    "an": ["anorexia"], "bn": ["bulimia"], "bed": ["binge"], "arfid": ["avoidant restrictive", "avoidant/restrictive"],
    "pmdd": ["premenstrual dysphoric"], "pms": ["premenstrual"], "dmdd": ["disruptive mood dysregulation", "irritability-anger", "irritability anger"],
    "odd": ["oppositional defiant"], "cd": ["conduct"], "ied": ["intermittent explosive"],
    "sud": ["substance", "use disorder"], "addiction": ["use disorder", "dependence", "substance", "addictive"],
    "dependence": ["dependence", "use disorder"], "alcoholism": ["alcohol"], "etoh": ["alcohol"], "drinking": ["alcohol"],
    "marijuana": ["cannabis"], "weed": ["cannabis"], "ganja": ["cannabis"], "bhang": ["cannabis"], "charas": ["cannabis"],
    "smoking": ["tobacco", "nicotine"], "cigarette": ["tobacco", "nicotine"], "gutka": ["tobacco", "nicotine"],
    "heroin": ["opioid"], "opium": ["opioid"], "morphine": ["opioid"], "smack": ["opioid"], "opiate": ["opioid"],
    "benzodiazepine": ["sedative", "hypnotic", "anxiolytic"], "benzo": ["sedative", "anxiolytic"], "sleeping pills": ["sedative", "hypnotic"],
    "meth": ["amphetamine", "stimulant"], "methamphetamine": ["amphetamine", "stimulant"], "ecstasy": ["mdma"], "lsd": ["hallucinogen"],
    "ketamine": ["dissociative drugs", "ketamine"], "inhalants": ["inhalant"], "solvent": ["inhalant"],
    "gaming": ["gaming"], "internet": ["gaming"], "gambling": ["gambling"],
    "insomnia": ["insomnia"], "sleeplessness": ["insomnia"], "nightmares": ["nightmare"], "sleepwalking": ["sleepwalking", "arousal"],
    "somnambulism": ["sleepwalking", "arousal"], "rls": ["restless legs"], "osa": ["obstructive sleep apnea"], "apnea": ["apnea"],
    "rbd": ["rem sleep behavior"], "night terrors": ["sleep terror"],
    "ed": ["erectile"], "impotence": ["erectile"], "pe": ["premature", "early ejaculation"], "vaginismus": ["penetration", "pain-penetration"],
    "dyspareunia": ["penetration", "pain-penetration"], "low libido": ["hypoactive sexual desire", "sexual interest"],
    "multiple personality": ["dissociative identity"], "mpd": ["dissociative identity"], "did": ["dissociative identity"],
    "conversion": ["conversion", "dissociative neurological", "functional neurological"], "fnd": ["functional neurological", "dissociative neurological"],
    "pnes": ["functional neurological", "dissociative neurological"], "pseudoseizures": ["functional neurological", "dissociative neurological"],
    "hypochondriasis": ["hypochondriasis", "illness anxiety"], "hypochondria": ["hypochondriasis", "illness anxiety"], "health anxiety": ["hypochondriasis", "illness anxiety"],
    "somatization": ["somatic symptom", "bodily distress"], "somatoform": ["somatic symptom", "bodily distress"], "bodily distress": ["bodily distress", "somatic symptom"],
    "nms": ["neuroleptic malignant"], "td": ["tardive"], "eps": ["dystonia", "parkinsonism", "akathisia"],
    "suicide": ["suicid"], "suicidal": ["suicid"], "self harm": ["self-injury", "self-harm", "self injury", "nonsuicidal"],
    "nssi": ["nonsuicidal self-injury", "non-suicidal self-injury"], "dsh": ["self-harm", "self-injury"],
    "grief": ["grief", "bereavement"], "bereavement": ["grief", "bereavement"],
    "postpartum": ["puerperium", "postpartum", "pregnancy"], "postnatal": ["puerperium", "postpartum"], "puerperal": ["puerperium"], "perinatal": ["puerperium", "pregnancy"],
    "gender": ["gender"], "transgender": ["gender"], "paraphilia": ["paraphilic"], "pedophilia": ["pedophilic"], "paedophilia": ["pedophilic"],
    "hair pulling": ["trichotillomania"], "skin picking": ["excoriation"], "bdd": ["body dysmorphic"],
    "social phobia": ["social anxiety"], "panic attack": ["panic"], "panic attacks": ["panic"],
    "rad": ["reactive attachment"], "dsed": ["disinhibited social"], "dysthymia": ["dysthymic", "persistent depressive"],
    "cyclothymia": ["cyclothymic"], "catatonic": ["catatonia"], "delirious": ["delirium"],
    "personality": ["personality"], "learning disability": ["learning", "intellectual"],
    "head injury": ["traumatic brain"], "tbi": ["traumatic brain"], "hiv": ["hiv", "human immunodeficiency"],
    "pica": ["pica"], "eating disorder": ["feeding", "eating"], "bedwetting": ["enuresis"], "soiling": ["encopresis"]
  };
  const PHRASES = Object.keys(SYN).filter((k) => k.includes(" ")).sort((a, b) => b.length - a.length);

  // Lower-case, drop punctuation and apostrophes, and align UK/US spellings on both sides.
  function norm(s) {
    return String(s).toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[‐-―]/g, "-")
      .replace(/[^a-z0-9.\-\s/]/g, " ")
      .replace(/[\-/]/g, " ")
      .replace(/iour/g, "ior")
      .replace(/is(e|ed|es|ing|ation|ations)\b/g, "iz$1")
      .replace(/paed/g, "ped").replace(/haem/g, "hem").replace(/oea/g, "ea").replace(/aemia/g, "emia")
      .replace(/\s+/g, " ").trim();
  }
  const compact = (s) => s.replace(/\s+/g, "");
  // A rough stem so different word forms still meet: obsession/obsessive -> obsess.
  function stem(t) {
    const m = t.match(/^(.{5,}?)(izations|ization|ations|ation|ions|ion|ives|ive|ies|ics|ic|ial|al|ia|ness|ing|es|s|y)$/);
    return m ? m[1] : t;
  }

  // Turn a query into groups; every group must match, any alternative within a group may match.
  function parse(q) {
    let text = norm(q);
    const groups = [];
    for (const ph of PHRASES) {
      const p = norm(ph);
      if (text.includes(p)) { groups.push(expand(p)); text = text.replace(p, " "); }
    }
    text.split(" ").filter(Boolean).forEach((t) => groups.push(expand(t)));
    return groups;
  }
  function expand(t) {
    const alts = new Set([t]);
    const syn = SYN[t] || SYN[t.replace(/s$/, "")];
    if (syn) syn.forEach((x) => alts.add(norm(x)));
    if (t.length >= 6 && !/\d/.test(t)) alts.add(stem(t));
    return [...alts].filter(Boolean);
  }
  // Pre-normalised haystack: { n: normalised text, c: same with no spaces }.
  function prep(text) { const n = norm(text); return { n, c: compact(n) }; }
  function hit(h, alt) { return h.n.indexOf(alt) >= 0 || (alt.includes(" ") && h.c.indexOf(compact(alt)) >= 0) || (alt.length > 5 && h.c.indexOf(alt) >= 0); }
  function matches(h, groups) { return groups.every((g) => g.some((a) => hit(h, a))); }
  // Words to highlight in results (original words plus their alternatives).
  function marks(groups) { return [...new Set([].concat(...groups))].filter((a) => a.length > 1); }

  window.SEARCH = { norm, parse, prep, matches, marks };
})();
