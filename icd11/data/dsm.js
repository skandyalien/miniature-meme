/* DSM-5-TR classification for the ICD-11 Explorer.
 * Contains: diagnosis names and chapter order (as organised in DSM-5-TR, 2022), the ICD-10-CM codes
 * DSM-5-TR lists for them (ICD-10-CM is a US government public-domain classification), the closest
 * ICD-11 category, and short comparison notes written for this app.
 * It deliberately does NOT contain DSM-5-TR diagnostic criteria or text, which are (c) American
 * Psychiatric Association. Use the DSM-5-TR manual for the criteria themselves.
 * Codes: c = [[label, code], ...]; icd = closest ICD-11 codes; v = comparison note (own wording).
 */
window.DSM_DATA = [
{ ch: "Neurodevelopmental Disorders", items: [
  { n: "Intellectual Developmental Disorder (Intellectual Disability)", c: [["Mild", "F70"], ["Moderate", "F71"], ["Severe", "F72"], ["Profound", "F73"]], icd: ["6A00"],
    v: "Both systems grade severity as mild, moderate, severe and profound. ICD-11 anchors the levels to standard deviations below the mean on normed tests, and offers behavioural indicator tables where testing is not possible; DSM-5-TR grades severity by adaptive functioning across conceptual, social and practical domains." },
  { n: "Global Developmental Delay", c: [["", "F88"]], icd: ["6A00.4"], v: "For children under 5 who cannot yet be reliably assessed. ICD-11 uses 'Disorder of intellectual development, provisional' for the same situation." },
  { n: "Unspecified Intellectual Developmental Disorder", c: [["", "F79"]], icd: ["6A00.Z"] },
  { n: "Language Disorder", c: [["", "F80.2"]], icd: ["6A01.2"], v: "ICD-11 'Developmental language disorder' adds subtypes by receptive, expressive or mainly pragmatic impairment." },
  { n: "Speech Sound Disorder", c: [["", "F80.0"]], icd: ["6A01.0"] },
  { n: "Childhood-Onset Fluency Disorder (Stuttering)", c: [["", "F80.81"]], icd: ["6A01.1"] },
  { n: "Social (Pragmatic) Communication Disorder", c: [["", "F80.82"]], icd: ["6A01.22"], v: "ICD-11 has no separate disorder; it is coded as developmental language disorder with impairment of mainly pragmatic language." },
  { n: "Unspecified Communication Disorder", c: [["", "F80.9"]], icd: ["6A01.Z"] },
  { n: "Autism Spectrum Disorder", c: [["", "F84.0"]], icd: ["6A02"],
    v: "ICD-11 builds intellectual development and functional language into the code itself (e.g., 6A02.0 without disorder of intellectual development and with mild or no impairment of functional language). DSM-5-TR records these as specifiers along with support levels 1-3." },
  { n: "Attention-Deficit/Hyperactivity Disorder", c: [["Combined presentation", "F90.2"], ["Predominantly inattentive presentation", "F90.0"], ["Predominantly hyperactive/impulsive presentation", "F90.1"], ["Other specified ADHD", "F90.8"], ["Unspecified ADHD", "F90.9"]], icd: ["6A05"],
    v: "Same three presentations in both. DSM-5-TR uses symptom counts (6 per domain, 5 from age 17) with onset before age 12; ICD-11 describes the pattern without fixed counts." },
  { n: "Specific Learning Disorder", c: [["With impairment in reading", "F81.0"], ["With impairment in written expression", "F81.81"], ["With impairment in mathematics", "F81.2"]], icd: ["6A03"] },
  { n: "Developmental Coordination Disorder", c: [["", "F82"]], icd: ["6A04"] },
  { n: "Stereotypic Movement Disorder", c: [["", "F98.4"]], icd: ["6A06"] },
  { n: "Tourette's Disorder", c: [["", "F95.2"]], icd: ["8A05.00"], v: "ICD-11 classifies primary tic disorders in the nervous system chapter (8A05) and cross-lists them under neurodevelopmental disorders." },
  { n: "Persistent (Chronic) Motor or Vocal Tic Disorder", c: [["", "F95.1"]], icd: ["8A05.01", "8A05.02"] },
  { n: "Provisional Tic Disorder", c: [["", "F95.0"]], icd: ["8A05.03"] },
  { n: "Other Specified / Unspecified Tic Disorder", c: [["Other specified", "F95.8"], ["Unspecified", "F95.9"]], icd: ["8A05.0Y", "8A05.0Z"] },
  { n: "Other Specified / Unspecified Neurodevelopmental Disorder", c: [["Other specified", "F88"], ["Unspecified", "F89"]], icd: ["6A0Y", "6A0Z"] }
]},
{ ch: "Schizophrenia Spectrum and Other Psychotic Disorders", items: [
  { n: "Schizotypal (Personality) Disorder", c: [["", "F21"]], icd: ["6A22"], v: "DSM-5-TR lists it here and in the personality disorders chapter; ICD-11 places it only with the primary psychotic disorders." },
  { n: "Delusional Disorder", c: [["", "F22"]], icd: ["6A24"], v: "DSM-5-TR requires delusions for at least 1 month; ICD-11 requires at least 3 months." },
  { n: "Brief Psychotic Disorder", c: [["", "F23"]], icd: ["6A23"],
    v: "DSM-5-TR: at least 1 day and less than 1 month. ICD-11 'Acute and transient psychotic disorder' has acute onset (within 2 weeks), rapidly changing symptoms, and usually resolves within 3 months." },
  { n: "Schizophreniform Disorder", c: [["", "F20.81"]], icd: ["6A20"], v: "No ICD-11 equivalent. Because ICD-11 needs only 1 month of symptoms for schizophrenia, most cases DSM calls schizophreniform (1-6 months) would be schizophrenia in ICD-11." },
  { n: "Schizophrenia", c: [["", "F20.9"]], icd: ["6A20", "6A25"],
    v: "DSM-5-TR requires 6 months of disturbance including at least 1 month of active-phase symptoms; ICD-11 requires 1 month. ICD-11 replaces old subtypes with symptom specifiers (6A25: positive, negative, depressive, manic, psychomotor, cognitive) and codes the episode course (first episode, multiple episodes, continuous)." },
  { n: "Schizoaffective Disorder", c: [["Bipolar type", "F25.0"], ["Depressive type", "F25.1"]], icd: ["6A21"],
    v: "ICD-11 makes it a cross-sectional, episode-based diagnosis: schizophrenia and a mood episode meet requirements in the same episode. DSM-5-TR is longitudinal: 2 weeks or more of psychosis without mood symptoms over the lifetime of the illness, with mood episodes present for most of the total duration." },
  { n: "Substance/Medication-Induced Psychotic Disorder", c: [["Alcohol, with mild use disorder", "F10.159"], ["Alcohol, with moderate or severe use disorder", "F10.259"], ["Alcohol, without use disorder", "F10.959"], ["Cannabis, with mild / mod-severe / no use disorder", "F12.159 / F12.259 / F12.959"], ["Amphetamine-type, with mild / mod-severe / no use disorder", "F15.159 / F15.259 / F15.959"], ["Cocaine, with mild / mod-severe / no use disorder", "F14.159 / F14.259 / F14.959"]], icd: ["6C40.6", "6C41.6", "6C46.6", "6C45.6"],
    v: "ICD-11 codes each substance separately under its own class (e.g., 6C40.6 alcohol-induced psychotic disorder)." },
  { n: "Psychotic Disorder Due to Another Medical Condition", c: [["With delusions", "F06.2"], ["With hallucinations", "F06.0"]], icd: ["6E61"] },
  { n: "Catatonia Associated With Another Mental Disorder", c: [["", "F06.1"]], icd: ["6A40"], v: "ICD-11 gives catatonia its own grouping (6A4) with associated, substance-induced and secondary forms. DSM-5-TR requires 3 of 12 features." },
  { n: "Catatonic Disorder Due to Another Medical Condition", c: [["", "F06.1"]], icd: ["6E69"] },
  { n: "Unspecified Catatonia", c: [["Code R29.818 first, then", "F06.1"]], icd: ["6A4Z"] },
  { n: "Other Specified / Unspecified Schizophrenia Spectrum and Other Psychotic Disorder", c: [["Other specified", "F28"], ["Unspecified", "F29"]], icd: ["6A2Y", "6A2Z"] }
]},
{ ch: "Bipolar and Related Disorders", items: [
  { n: "Bipolar I Disorder", c: [["Current/most recent episode manic: mild", "F31.11"], ["Manic: moderate", "F31.12"], ["Manic: severe", "F31.13"], ["Manic: with psychotic features", "F31.2"], ["Manic: in partial remission", "F31.73"], ["Manic: in full remission", "F31.74"], ["Current/most recent episode hypomanic", "F31.0"], ["Hypomanic: in partial remission", "F31.71"], ["Hypomanic: in full remission", "F31.72"], ["Current/most recent episode depressed: mild", "F31.31"], ["Depressed: moderate", "F31.32"], ["Depressed: severe", "F31.4"], ["Depressed: with psychotic features", "F31.5"], ["Depressed: in partial remission", "F31.75"], ["Depressed: in full remission", "F31.76"], ["Current/most recent episode unspecified", "F31.9"]], icd: ["6A60"],
    v: "ICD-11 keeps the 'mixed episode' as an episode type; DSM-5-TR uses a 'with mixed features' specifier instead. ICD-11 also accepts increased activity or energy as the core of mania alongside mood change, as DSM-5-TR does." },
  { n: "Bipolar II Disorder", c: [["", "F31.81"]], icd: ["6A61"], v: "DSM-5-TR requires hypomania lasting at least 4 days; ICD-11 says 'several days'." },
  { n: "Cyclothymic Disorder", c: [["", "F34.0"]], icd: ["6A62"] },
  { n: "Substance/Medication-Induced Bipolar and Related Disorder", c: [["Alcohol, with mild / mod-severe / no use disorder", "F10.14 / F10.24 / F10.94"]], icd: ["6C40.70"] },
  { n: "Bipolar and Related Disorder Due to Another Medical Condition", c: [["With manic features", "F06.33"], ["With manic- or hypomanic-like episode", "F06.33"], ["With mixed features", "F06.34"]], icd: ["6E62"] },
  { n: "Other Specified / Unspecified Bipolar and Related Disorder", c: [["Other specified", "F31.89"], ["Unspecified", "F31.9"]], icd: ["6A6Y", "6A6Z"] },
  { n: "Unspecified Mood Disorder", c: [["", "F39"]], icd: ["6A8Z"], v: "New in DSM-5-TR, for mood symptoms when it is not yet clear whether the disorder is bipolar or depressive." }
]},
{ ch: "Depressive Disorders", items: [
  { n: "Disruptive Mood Dysregulation Disorder", c: [["", "F34.81"]], icd: ["6C90.0"], v: "No separate ICD-11 disorder; ICD-11 codes this presentation as oppositional defiant disorder with chronic irritability-anger." },
  { n: "Major Depressive Disorder, Single Episode", c: [["Mild", "F32.0"], ["Moderate", "F32.1"], ["Severe", "F32.2"], ["With psychotic features", "F32.3"], ["In partial remission", "F32.4"], ["In full remission", "F32.5"], ["Unspecified", "F32.9"]], icd: ["6A70"],
    v: "Both require 2 weeks. DSM-5-TR uses 5 of 9 symptoms. ICD-11 lists 10 symptoms in affective, cognitive-behavioural and neurovegetative clusters, adding hopelessness, and requires at least 5." },
  { n: "Major Depressive Disorder, Recurrent Episode", c: [["Mild", "F33.0"], ["Moderate", "F33.1"], ["Severe", "F33.2"], ["With psychotic features", "F33.3"], ["In partial remission", "F33.41"], ["In full remission", "F33.42"], ["Unspecified", "F33.9"]], icd: ["6A71"] },
  { n: "Persistent Depressive Disorder (Dysthymia)", c: [["", "F34.1"]], icd: ["6A72"], v: "Both need 2 years (DSM-5-TR: 1 year in children). In ICD-11 dysthymic disorder, the first 2 years must not include a depressive episode; DSM-5-TR allows major depressive episodes throughout and uses specifiers instead." },
  { n: "Premenstrual Dysphoric Disorder", c: [["", "F32.81"]], icd: ["GA34.41"], v: "ICD-11 classifies it in the genitourinary chapter and cross-lists it under depressive disorders." },
  { n: "Substance/Medication-Induced Depressive Disorder", c: [["Alcohol, with mild / mod-severe / no use disorder", "F10.14 / F10.24 / F10.94"]], icd: ["6C40.70"] },
  { n: "Depressive Disorder Due to Another Medical Condition", c: [["With depressive features", "F06.31"], ["With major depressive-like episode", "F06.32"], ["With mixed features", "F06.34"]], icd: ["6E62"] },
  { n: "Other Specified / Unspecified Depressive Disorder", c: [["Other specified", "F32.89"], ["Unspecified", "F32.A"]], icd: ["6A7Y", "6A7Z"] },
  { n: "(ICD-11 only) Mixed Depressive and Anxiety Disorder", c: [["Not a DSM-5-TR diagnosis", "-"]], icd: ["6A73"], v: "ICD-11 includes this category; in DSM-5-TR such presentations are usually other specified depressive disorder or use the 'with anxious distress' specifier." }
]},
{ ch: "Anxiety Disorders", items: [
  { n: "Separation Anxiety Disorder", c: [["", "F93.0"]], icd: ["6B05"] },
  { n: "Selective Mutism", c: [["", "F94.0"]], icd: ["6B06"] },
  { n: "Specific Phobia", c: [["Animal", "F40.218"], ["Natural environment", "F40.228"], ["Blood-injection-injury: fear of blood", "F40.230"], ["Fear of injections and transfusions", "F40.231"], ["Fear of other medical care", "F40.232"], ["Fear of injury", "F40.233"], ["Situational", "F40.248"], ["Other", "F40.298"]], icd: ["6B03"], v: "DSM-5-TR typically requires 6 months; ICD-11 says 'several months'." },
  { n: "Social Anxiety Disorder", c: [["", "F40.10"]], icd: ["6B04"] },
  { n: "Panic Disorder", c: [["", "F41.0"]], icd: ["6B01"] },
  { n: "Agoraphobia", c: [["", "F40.00"]], icd: ["6B02"] },
  { n: "Generalized Anxiety Disorder", c: [["", "F41.1"]], icd: ["6B00"], v: "DSM-5-TR requires 6 months of excessive worry with 3 of 6 symptoms. ICD-11 requires several months of either general apprehension or worry focused on multiple everyday events, without a fixed symptom count." },
  { n: "Substance/Medication-Induced Anxiety Disorder", c: [["Alcohol, with mild / mod-severe / no use disorder", "F10.180 / F10.280 / F10.980"]], icd: ["6C40.71"] },
  { n: "Anxiety Disorder Due to Another Medical Condition", c: [["", "F06.4"]], icd: ["6E63"] },
  { n: "Other Specified / Unspecified Anxiety Disorder", c: [["Other specified", "F41.8"], ["Unspecified", "F41.9"]], icd: ["6B0Y", "6B0Z"] }
]},
{ ch: "Obsessive-Compulsive and Related Disorders", items: [
  { n: "Obsessive-Compulsive Disorder", c: [["", "F42.2"]], icd: ["6B20"], v: "Both use an insight specifier (good/fair, poor, absent/delusional). DSM-5-TR adds a tic-related specifier." },
  { n: "Body Dysmorphic Disorder", c: [["", "F45.22"]], icd: ["6B21"] },
  { n: "Hoarding Disorder", c: [["", "F42.3"]], icd: ["6B24"] },
  { n: "Trichotillomania (Hair-Pulling Disorder)", c: [["", "F63.3"]], icd: ["6B25.0"] },
  { n: "Excoriation (Skin-Picking) Disorder", c: [["", "L98.1"]], icd: ["6B25.1"] },
  { n: "Substance/Medication-Induced Obsessive-Compulsive and Related Disorder", c: [["Amphetamine-type, with mild / mod-severe / no use disorder", "F15.188 / F15.288 / F15.988"]], icd: ["6C46.72"] },
  { n: "Obsessive-Compulsive and Related Disorder Due to Another Medical Condition", c: [["", "F06.8"]], icd: ["6E64"] },
  { n: "Other Specified / Unspecified Obsessive-Compulsive and Related Disorder", c: [["Other specified", "F42.8"], ["Unspecified", "F42.9"]], icd: ["6B2Y", "6B2Z"] },
  { n: "(ICD-11 only) Olfactory Reference Disorder", c: [["DSM-5-TR: other specified OCRD", "F42.8"]], icd: ["6B22"] },
  { n: "(ICD-11 placement) Hypochondriasis", c: [["DSM-5-TR equivalent: illness anxiety disorder", "F45.21"]], icd: ["6B23"], v: "ICD-11 groups hypochondriasis with obsessive-compulsive disorders; DSM-5-TR places illness anxiety disorder with somatic symptom disorders." }
]},
{ ch: "Trauma- and Stressor-Related Disorders", items: [
  { n: "Reactive Attachment Disorder", c: [["", "F94.1"]], icd: ["6B44"] },
  { n: "Disinhibited Social Engagement Disorder", c: [["", "F94.2"]], icd: ["6B45"] },
  { n: "Posttraumatic Stress Disorder", c: [["", "F43.10"]], icd: ["6B40"],
    v: "DSM-5-TR uses 4 clusters (intrusion, avoidance, negative alterations in cognition and mood, arousal) lasting over 1 month, with a separate preschool subtype. ICD-11 uses a narrower core: re-experiencing in the present, avoidance, and a persistent sense of current threat, for at least several weeks." },
  { n: "(ICD-11 only) Complex Posttraumatic Stress Disorder", c: [["Not a DSM-5-TR diagnosis", "-"]], icd: ["6B41"], v: "PTSD plus disturbances in self-organisation: affect dysregulation, negative self-concept, and relationship difficulties." },
  { n: "Acute Stress Disorder", c: [["", "F43.0"]], icd: ["QE84"], v: "DSM-5-TR disorder lasting 3 days to 1 month after trauma. ICD-11 treats an acute stress reaction as a normal response and codes it outside the mental disorders chapter." },
  { n: "Adjustment Disorders", c: [["With depressed mood", "F43.21"], ["With anxiety", "F43.22"], ["With mixed anxiety and depressed mood", "F43.23"], ["With disturbance of conduct", "F43.24"], ["With mixed disturbance of emotions and conduct", "F43.25"], ["Unspecified", "F43.20"]], icd: ["6B43"], v: "DSM-5-TR: onset within 3 months of the stressor. ICD-11: usually within 1 month, centred on preoccupation with the stressor and failure to adapt, and resolves within about 6 months." },
  { n: "Prolonged Grief Disorder", c: [["", "F43.81"]], icd: ["6B42"], v: "New in DSM-5-TR (first printed as F43.8). DSM-5-TR requires at least 12 months after the death (6 months for children); ICD-11 requires at least 6 months." },
  { n: "Other Specified / Unspecified Trauma- and Stressor-Related Disorder", c: [["Other specified", "F43.89"], ["Unspecified", "F43.9"]], icd: ["6B4Y", "6B4Z"] }
]},
{ ch: "Dissociative Disorders", items: [
  { n: "Dissociative Identity Disorder", c: [["", "F44.81"]], icd: ["6B64"] },
  { n: "(ICD-11 only) Partial Dissociative Identity Disorder", c: [["DSM-5-TR: other specified dissociative disorder", "F44.89"]], icd: ["6B65"] },
  { n: "Dissociative Amnesia", c: [["", "F44.0"], ["With dissociative fugue", "F44.1"]], icd: ["6B61"] },
  { n: "Depersonalization/Derealization Disorder", c: [["", "F48.1"]], icd: ["6B66"] },
  { n: "(ICD-11 only) Trance Disorder / Possession Trance Disorder", c: [["DSM-5-TR: other specified dissociative disorder", "F44.89"]], icd: ["6B62", "6B63"] },
  { n: "Other Specified / Unspecified Dissociative Disorder", c: [["Other specified", "F44.89"], ["Unspecified", "F44.9"]], icd: ["6B6Y", "6B6Z"] }
]},
{ ch: "Somatic Symptom and Related Disorders", items: [
  { n: "Somatic Symptom Disorder", c: [["", "F45.1"]], icd: ["6C20"], v: "ICD-11 'Bodily distress disorder' covers a similar concept: distressing bodily symptoms with excessive attention to them." },
  { n: "Illness Anxiety Disorder", c: [["", "F45.21"]], icd: ["6B23"], v: "In ICD-11 this is hypochondriasis, grouped with the obsessive-compulsive disorders." },
  { n: "Functional Neurological Symptom Disorder (Conversion Disorder)", c: [["With weakness or paralysis", "F44.4"], ["With abnormal movement", "F44.4"], ["With swallowing symptoms", "F44.4"], ["With speech symptom", "F44.4"], ["With attacks or seizures", "F44.5"], ["With anesthesia or sensory loss", "F44.6"], ["With special sensory symptom", "F44.6"], ["With mixed symptoms", "F44.7"]], icd: ["6B60"], v: "ICD-11 calls it dissociative neurological symptom disorder and places it in the dissociative disorders grouping." },
  { n: "Psychological Factors Affecting Other Medical Conditions", c: [["", "F54"]], icd: ["6E40"] },
  { n: "Factitious Disorder", c: [["Imposed on self", "F68.10"], ["Imposed on another", "F68.A"]], icd: ["6D50", "6D51"] },
  { n: "Other Specified / Unspecified Somatic Symptom and Related Disorder", c: [["Other specified", "F45.8"], ["Unspecified", "F45.9"]], icd: ["6C2Z"] }
]},
{ ch: "Feeding and Eating Disorders", items: [
  { n: "Pica", c: [["In children", "F98.3"], ["In adults", "F50.89"]], icd: ["6B84"] },
  { n: "Rumination Disorder", c: [["", "F98.21"]], icd: ["6B85"] },
  { n: "Avoidant/Restrictive Food Intake Disorder", c: [["", "F50.82"]], icd: ["6B83"] },
  { n: "Anorexia Nervosa", c: [["Restricting type", "F50.01"], ["Binge-eating/purging type", "F50.02"]], icd: ["6B80"], v: "ICD-11 uses a BMI under 18.5 in adults and codes 'significantly low' versus 'dangerously low' (under 14) body weight; DSM-5-TR grades severity by BMI (mild 17 or more to extreme under 15). Neither requires amenorrhoea." },
  { n: "Bulimia Nervosa", c: [["", "F50.2"]], icd: ["6B81"] },
  { n: "Binge-Eating Disorder", c: [["", "F50.81"]], icd: ["6B82"], v: "DSM-5-TR: binges at least once a week for 3 months. ICD-11: frequent binges (once a week or more) over several months, and does not require the loss-of-control features to be counted." },
  { n: "Other Specified / Unspecified Feeding or Eating Disorder", c: [["Other specified", "F50.89"], ["Unspecified", "F50.9"]], icd: ["6B8Y", "6B8Z"] }
]},
{ ch: "Elimination Disorders", items: [
  { n: "Enuresis", c: [["", "N39.498"]], icd: ["6C00"] },
  { n: "Encopresis", c: [["", "R15.9"]], icd: ["6C01"] },
  { n: "Other Specified / Unspecified Elimination Disorder", c: [["Other specified, with urinary symptoms", "N39.498"], ["Other specified, with fecal symptoms", "R15.9"], ["Unspecified, with urinary symptoms", "R32"], ["Unspecified, with fecal symptoms", "R15.9"]], icd: ["6C0Z"] }
]},
{ ch: "Sleep-Wake Disorders", items: [
  { n: "Insomnia Disorder", c: [["", "F51.01"]], icd: ["7A00", "7A01"], v: "ICD-11 puts sleep-wake disorders in their own chapter (07) and splits chronic insomnia (at least 3 months) from short-term insomnia." },
  { n: "Hypersomnolence Disorder", c: [["", "F51.11"]], icd: ["7A21"] },
  { n: "Narcolepsy", c: [["With cataplexy or hypocretin deficiency (type 1)", "G47.411"], ["Without cataplexy and without hypocretin deficiency or not measured (type 2)", "G47.419"], ["Secondary to another medical condition, with cataplexy", "G47.421"], ["Secondary to another medical condition, without cataplexy", "G47.429"]], icd: ["7A20"] },
  { n: "Obstructive Sleep Apnea Hypopnea", c: [["", "G47.33"]], icd: ["7A41"] },
  { n: "Central Sleep Apnea", c: [["Idiopathic", "G47.31"], ["Cheyne-Stokes breathing", "R06.3"], ["Comorbid with opioid use", "G47.37"]], icd: ["7A40"] },
  { n: "Sleep-Related Hypoventilation", c: [["Idiopathic", "G47.34"], ["Congenital central alveolar", "G47.35"], ["Comorbid", "G47.36"]], icd: ["7A42"] },
  { n: "Circadian Rhythm Sleep-Wake Disorders", c: [["Delayed sleep phase type", "G47.21"], ["Advanced sleep phase type", "G47.22"], ["Irregular sleep-wake type", "G47.23"], ["Non-24-hour sleep-wake type", "G47.24"], ["Shift work type", "G47.26"], ["Unspecified type", "G47.20"]], icd: ["BlockL1-7A6"] },
  { n: "Non-Rapid Eye Movement Sleep Arousal Disorders", c: [["Sleepwalking type", "F51.3"], ["Sleep terror type", "F51.4"]], icd: ["7B00"] },
  { n: "Nightmare Disorder", c: [["", "F51.5"]], icd: ["7B01.2"] },
  { n: "Rapid Eye Movement Sleep Behavior Disorder", c: [["", "G47.52"]], icd: ["7B01.0"] },
  { n: "Restless Legs Syndrome", c: [["", "G25.81"]], icd: ["7A80"] },
  { n: "Other Specified / Unspecified Insomnia, Hypersomnolence or Sleep-Wake Disorder", c: [["Other specified insomnia", "G47.09"], ["Unspecified insomnia", "G47.00"], ["Other specified hypersomnolence", "G47.19"], ["Unspecified hypersomnolence", "G47.10"], ["Other specified sleep-wake", "G47.8"], ["Unspecified sleep-wake", "G47.9"]], icd: ["7A0Z", "7A2Z"] }
]},
{ ch: "Sexual Dysfunctions", items: [
  { n: "Delayed Ejaculation", c: [["", "F52.32"]], icd: ["HA03.1"], v: "ICD-11 moves sexual dysfunctions out of the mental disorders chapter into chapter 17 (conditions related to sexual health), and drops the strict 6-month duration rule." },
  { n: "Erectile Disorder", c: [["", "F52.21"]], icd: ["HA01.1"] },
  { n: "Female Orgasmic Disorder", c: [["", "F52.31"]], icd: ["HA02.0"] },
  { n: "Female Sexual Interest/Arousal Disorder", c: [["", "F52.22"]], icd: ["HA00.0", "HA01.0"] },
  { n: "Genito-Pelvic Pain/Penetration Disorder", c: [["", "F52.6"]], icd: ["HA20"] },
  { n: "Male Hypoactive Sexual Desire Disorder", c: [["", "F52.0"]], icd: ["HA00.0"] },
  { n: "Premature (Early) Ejaculation", c: [["", "F52.4"]], icd: ["HA03.0"] },
  { n: "Other Specified / Unspecified Sexual Dysfunction", c: [["Other specified", "F52.8"], ["Unspecified", "F52.9"]], icd: [] }
]},
{ ch: "Gender Dysphoria", items: [
  { n: "Gender Dysphoria in Children", c: [["", "F64.2"]], icd: ["HA61"], v: "ICD-11 'Gender incongruence' is not a mental disorder; it is in chapter 17 (conditions related to sexual health) and does not require distress." },
  { n: "Gender Dysphoria in Adolescents and Adults", c: [["", "F64.0"]], icd: ["HA60"] },
  { n: "Other Specified / Unspecified Gender Dysphoria", c: [["Other specified", "F64.8"], ["Unspecified", "F64.9"]], icd: ["HA6Z"] }
]},
{ ch: "Disruptive, Impulse-Control, and Conduct Disorders", items: [
  { n: "Oppositional Defiant Disorder", c: [["", "F91.3"]], icd: ["6C90"], v: "ICD-11 adds a 'with chronic irritability-anger' specifier, which covers what DSM-5-TR calls disruptive mood dysregulation disorder." },
  { n: "Intermittent Explosive Disorder", c: [["", "F63.81"]], icd: ["6C73"] },
  { n: "Conduct Disorder", c: [["Childhood-onset type", "F91.1"], ["Adolescent-onset type", "F91.2"], ["Unspecified onset", "F91.9"]], icd: ["6C91"] },
  { n: "Antisocial Personality Disorder", c: [["", "F60.2"]], icd: ["6D10", "6D11.2"], v: "Listed in both this chapter and personality disorders. In ICD-11 it is a personality disorder with prominent dissociality (and often disinhibition) traits." },
  { n: "Pyromania", c: [["", "F63.1"]], icd: ["6C70"] },
  { n: "Kleptomania", c: [["", "F63.2"]], icd: ["6C71"] },
  { n: "(ICD-11 only) Compulsive Sexual Behaviour Disorder", c: [["Not a DSM-5-TR diagnosis", "-"]], icd: ["6C72"] },
  { n: "Other Specified / Unspecified Disruptive, Impulse-Control, and Conduct Disorder", c: [["Other specified", "F91.8"], ["Unspecified", "F91.9"]], icd: ["6C9Y", "6C9Z"] }
]},
{ ch: "Substance-Related and Addictive Disorders", items: [
  { n: "Alcohol-Related Disorders", c: [["Alcohol use disorder, mild", "F10.10"], ["Alcohol use disorder, moderate", "F10.20"], ["Alcohol use disorder, severe", "F10.20"], ["Mild, in early or sustained remission", "F10.11"], ["Moderate or severe, in early or sustained remission", "F10.21"], ["Alcohol intoxication, with mild / mod-severe / no use disorder", "F10.120 / F10.220 / F10.920"], ["Alcohol withdrawal without perceptual disturbances, with mild / mod-severe / no use disorder", "F10.130 / F10.230 / F10.930"], ["Alcohol withdrawal with perceptual disturbances, with mild / mod-severe / no use disorder", "F10.132 / F10.232 / F10.932"]], icd: ["6C40"],
    v: "DSM-5-TR rates one 'use disorder' by how many of 11 criteria are met (2-3 mild, 4-5 moderate, 6 or more severe). ICD-11 separates 'harmful pattern of use' from 'dependence' (2 of 3 core features over 12 months, or continuous use for 1 month), and adds 'episode of harmful use' and 'hazardous use' (QE10)." },
  { n: "Caffeine-Related Disorders", c: [["Caffeine intoxication", "F15.920"], ["Caffeine withdrawal", "F15.93"]], icd: ["6C48"], v: "DSM-5-TR lists caffeine use disorder only as a condition for further study." },
  { n: "Cannabis-Related Disorders", c: [["Cannabis use disorder, mild", "F12.10"], ["Cannabis use disorder, moderate or severe", "F12.20"], ["Intoxication without perceptual disturbances, with mild / mod-severe / no use disorder", "F12.120 / F12.220 / F12.920"], ["Cannabis withdrawal, with mild / mod-severe / no use disorder", "F12.13 / F12.23 / F12.93"]], icd: ["6C41"] },
  { n: "Hallucinogen-Related Disorders", c: [["Phencyclidine use disorder, mild / mod-severe", "F16.10 / F16.20"], ["Other hallucinogen use disorder, mild / mod-severe", "F16.10 / F16.20"], ["Hallucinogen intoxication, with mild / mod-severe / no use disorder", "F16.120 / F16.220 / F16.920"], ["Hallucinogen persisting perception disorder", "F16.983"]], icd: ["6C49", "6C4D"] },
  { n: "Inhalant-Related Disorders", c: [["Inhalant use disorder, mild / mod-severe", "F18.10 / F18.20"], ["Inhalant intoxication, with mild / mod-severe / no use disorder", "F18.120 / F18.220 / F18.920"]], icd: ["6C4B"] },
  { n: "Opioid-Related Disorders", c: [["Opioid use disorder, mild", "F11.10"], ["Opioid use disorder, moderate or severe", "F11.20"], ["Intoxication without perceptual disturbances, with mild / mod-severe / no use disorder", "F11.120 / F11.220 / F11.920"], ["Opioid withdrawal, with mild / mod-severe / no use disorder", "F11.13 / F11.23 / F11.93"]], icd: ["6C43"] },
  { n: "Sedative-, Hypnotic-, or Anxiolytic-Related Disorders", c: [["Use disorder, mild / mod-severe", "F13.10 / F13.20"], ["Intoxication, with mild / mod-severe / no use disorder", "F13.120 / F13.220 / F13.920"], ["Withdrawal without perceptual disturbances, with mild / mod-severe / no use disorder", "F13.130 / F13.230 / F13.930"]], icd: ["6C44"] },
  { n: "Stimulant-Related Disorders", c: [["Amphetamine-type use disorder, mild / mod-severe", "F15.10 / F15.20"], ["Cocaine use disorder, mild / mod-severe", "F14.10 / F14.20"], ["Amphetamine-type intoxication without perceptual disturbances, with mild / mod-severe / no use disorder", "F15.120 / F15.220 / F15.920"], ["Cocaine intoxication without perceptual disturbances, with mild / mod-severe / no use disorder", "F14.120 / F14.220 / F14.920"], ["Amphetamine-type withdrawal, with mild / mod-severe use disorder", "F15.13 / F15.23"], ["Cocaine withdrawal, with mild / mod-severe use disorder", "F14.13 / F14.23"]], icd: ["6C46", "6C45"] },
  { n: "Tobacco-Related Disorders", c: [["Tobacco use disorder, mild", "Z72.0"], ["Tobacco use disorder, moderate or severe", "F17.200"], ["Tobacco withdrawal", "F17.203"]], icd: ["6C4A"] },
  { n: "Other (or Unknown) Substance-Related Disorders", c: [["Use disorder, mild / mod-severe", "F19.10 / F19.20"], ["Intoxication, with mild / mod-severe / no use disorder", "F19.120 / F19.220 / F19.920"], ["Withdrawal, with mild / mod-severe / no use disorder", "F19.130 / F19.230 / F19.930"]], icd: ["6C4E", "6C4F"] },
  { n: "Gambling Disorder", c: [["", "F63.0"]], icd: ["6C50"], v: "DSM-5-TR needs 4 of 9 criteria in 12 months. ICD-11 describes impaired control, increasing priority and continuation despite harm, usually over 12 months." },
  { n: "(ICD-11 only) Gaming Disorder", c: [["DSM-5-TR: Internet gaming disorder is a condition for further study", "-"]], icd: ["6C51"] }
]},
{ ch: "Neurocognitive Disorders", items: [
  { n: "Delirium", c: [["Due to another medical condition", "F05"], ["Due to multiple etiologies", "F05"], ["Substance intoxication / withdrawal / medication-induced", "substance-specific F1x codes"]], icd: ["6D70"] },
  { n: "Major or Mild Neurocognitive Disorder Due to Alzheimer's Disease", c: [["Major, probable: code G30.9 first, then", "F02.80 / F02.81- (severity subcodes F02.A-, F02.B-, F02.C-)"], ["Mild", "G31.84"]], icd: ["6D80", "6D71"],
    v: "DSM-5-TR uses major versus mild neurocognitive disorder; ICD-11 uses dementia (6D8) versus mild neurocognitive disorder (6D71), and adds the aetiology (e.g., 8A20 Alzheimer disease) as a separate code." },
  { n: "Major or Mild Frontotemporal Neurocognitive Disorder", c: [["Major: code G31.09 first, then", "F02.8-"], ["Mild", "G31.84"]], icd: ["6D83"] },
  { n: "Major or Mild Neurocognitive Disorder With Lewy Bodies", c: [["Major: code G31.83 first, then", "F02.8-"], ["Mild", "G31.84"]], icd: ["6D82"] },
  { n: "Major or Mild Vascular Neurocognitive Disorder", c: [["Major", "F01.5-"], ["Mild", "G31.84"]], icd: ["6D81"] },
  { n: "Major or Mild Neurocognitive Disorder Due to Traumatic Brain Injury", c: [["Major: code S06.2X9S first, then", "F02.8-"], ["Mild", "G31.84"]], icd: ["6D85"] },
  { n: "Substance/Medication-Induced Major or Mild Neurocognitive Disorder", c: [["Alcohol, major, with mod-severe use disorder (amnestic-confabulatory type)", "F10.26"], ["Alcohol, major, with mod-severe use disorder (nonamnestic-confabulatory type)", "F10.27"]], icd: ["6D84"] },
  { n: "Major or Mild Neurocognitive Disorder Due to HIV Infection, Prion Disease, Parkinson's Disease, Huntington's Disease, or Another Medical Condition", c: [["HIV: code B20 first, then", "F02.8-"], ["Prion disease: code A81.9 first, then", "F02.8-"], ["Parkinson's disease: code G20 first, then", "F02.8-"], ["Huntington's disease: code G10 first, then", "F02.8-"], ["Mild (all of the above)", "G31.84"]], icd: ["6D85"] },
  { n: "Unspecified Neurocognitive Disorder", c: [["", "R41.9"]], icd: ["6D8Z"] }
]},
{ ch: "Personality Disorders", items: [
  { n: "About personality disorders in ICD-11", c: [["ICD-11 codes severity, then optional trait domains", "6D10 + 6D11.x"]], icd: ["6D10", "6D11"],
    v: "ICD-11 drops the named types. It codes overall severity (mild 6D10.0, moderate 6D10.1, severe 6D10.2, or personality difficulty QE50.7) and then any prominent trait domains: negative affectivity, detachment, dissociality, disinhibition, anankastia, and a borderline pattern specifier. The ICD-11 links on each type below are the nearest trait domains, as a guide only." },
  { n: "Paranoid Personality Disorder", c: [["", "F60.0"]], icd: ["6D11.0", "6D11.1"] },
  { n: "Schizoid Personality Disorder", c: [["", "F60.1"]], icd: ["6D11.1"] },
  { n: "Schizotypal Personality Disorder", c: [["", "F21"]], icd: ["6A22"] },
  { n: "Antisocial Personality Disorder", c: [["", "F60.2"]], icd: ["6D11.2", "6D11.3"] },
  { n: "Borderline Personality Disorder", c: [["", "F60.3"]], icd: ["6D11.5"] },
  { n: "Histrionic Personality Disorder", c: [["", "F60.4"]], icd: ["6D11.2", "6D11.0"] },
  { n: "Narcissistic Personality Disorder", c: [["", "F60.81"]], icd: ["6D11.2"] },
  { n: "Avoidant Personality Disorder", c: [["", "F60.6"]], icd: ["6D11.0", "6D11.1"] },
  { n: "Dependent Personality Disorder", c: [["", "F60.7"]], icd: ["6D11.0"] },
  { n: "Obsessive-Compulsive Personality Disorder", c: [["", "F60.5"]], icd: ["6D11.4"] },
  { n: "Personality Change Due to Another Medical Condition", c: [["", "F07.0"]], icd: ["6E68"] },
  { n: "Other Specified / Unspecified Personality Disorder", c: [["Other specified", "F60.89"], ["Unspecified", "F60.9"]], icd: ["6D10.Z"] }
]},
{ ch: "Paraphilic Disorders", items: [
  { n: "Voyeuristic Disorder", c: [["", "F65.3"]], icd: ["6D31"], v: "ICD-11 keeps paraphilic disorders that involve non-consenting people, or solitary or consenting behaviour only when it causes marked distress or risk of injury or death." },
  { n: "Exhibitionistic Disorder", c: [["", "F65.2"]], icd: ["6D30"] },
  { n: "Frotteuristic Disorder", c: [["", "F65.81"]], icd: ["6D34"] },
  { n: "Sexual Masochism Disorder", c: [["", "F65.51"]], icd: ["6D36"], v: "No separate ICD-11 category; only coded (6D36) when it causes marked distress or significant risk." },
  { n: "Sexual Sadism Disorder", c: [["", "F65.52"]], icd: ["6D33"], v: "ICD-11 'Coercive sexual sadism disorder' requires non-consenting people to be involved." },
  { n: "Pedophilic Disorder", c: [["", "F65.4"]], icd: ["6D32"] },
  { n: "Fetishistic Disorder", c: [["", "F65.0"]], icd: ["6D36"], v: "Not a separate ICD-11 category." },
  { n: "Transvestic Disorder", c: [["", "F65.1"]], icd: ["6D36"], v: "Not a separate ICD-11 category." },
  { n: "Other Specified / Unspecified Paraphilic Disorder", c: [["Other specified", "F65.89"], ["Unspecified", "F65.9"]], icd: ["6D35", "6D3Z"] }
]},
{ ch: "Other Mental Disorders and Additional Codes", items: [
  { n: "Other Specified Mental Disorder Due to Another Medical Condition", c: [["", "F06.8"]], icd: ["6E6Y"] },
  { n: "Unspecified Mental Disorder Due to Another Medical Condition", c: [["", "F09"]], icd: ["6E6Z"] },
  { n: "Other Specified / Unspecified Mental Disorder", c: [["Other specified", "F99"], ["Unspecified", "F99"]], icd: ["6E8Y", "6E8Z"] },
  { n: "No Diagnosis or Condition", c: [["", "Z03.89"]], icd: [] }
]},
{ ch: "Medication-Induced Movement Disorders and Other Adverse Effects of Medication", items: [
  { n: "Medication-Induced Parkinsonism", c: [["Antipsychotic or other dopamine receptor blocking agent-induced", "G21.11"], ["Other medication-induced", "G21.19"]], icd: [] },
  { n: "Neuroleptic Malignant Syndrome", c: [["", "G21.0"]], icd: [] },
  { n: "Medication-Induced Acute Dystonia", c: [["", "G24.02"]], icd: [] },
  { n: "Medication-Induced Acute Akathisia", c: [["", "G25.71"]], icd: [] },
  { n: "Tardive Dyskinesia", c: [["", "G24.01"]], icd: [] },
  { n: "Tardive Dystonia / Tardive Akathisia", c: [["Tardive dystonia", "G24.09"], ["Tardive akathisia", "G25.71"]], icd: [] },
  { n: "Medication-Induced Postural Tremor", c: [["", "G25.1"]], icd: [] },
  { n: "Antidepressant Discontinuation Syndrome", c: [["Initial encounter", "T43.205A"], ["Subsequent encounter", "T43.205D"], ["Sequelae", "T43.205S"]], icd: [] }
]},
{ ch: "Suicidal Behavior and Nonsuicidal Self-Injury (new codes in DSM-5-TR)", items: [
  { n: "Suicidal Behavior", c: [["Current, initial encounter", "T14.91A"], ["Current, subsequent encounter", "T14.91D"], ["History of suicidal behavior", "Z91.51"]], icd: ["MB23.S", "MB23.R", "MB26.A"] },
  { n: "Nonsuicidal Self-Injury", c: [["Current", "R45.88"], ["History of nonsuicidal self-injury", "Z91.52"]], icd: ["MB23.E", "QC4B"] }
]}
];
