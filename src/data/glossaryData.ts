import type { GlossaryTerm } from '../types/health';

export const CURATED_GLOSSARY: GlossaryTerm[] = [
  {
    id: 'resting-heart-rate',
    term: 'Resting Heart Rate',
    aliases: ['heart rate', 'pulse', 'rhr', 'bpm', 'beats per minute'],
    category: 'Cardiovascular Wellness',
    plainExplanation:
      'Resting heart rate is the number of times your heart beats per minute while you are calm, seated, and physically at rest. For many adults, a typical resting range is roughly 60 to 100 beats per minute, though fitness level, hydration, stress, sleep, and medications can shift what is normal for an individual.',
    unfamiliarTerms: [
      {
        term: 'BPM (Beats Per Minute)',
        definition: 'The standard unit measuring how many heart contractions occur in one minute.',
      },
      {
        term: 'Bradycardia / Tachycardia',
        definition:
          'Clinical terms used when a heart rate is slower than 60 bpm or faster than 100 bpm at rest; context from a clinician determines whether a reading is expected or needs review.',
      },
    ],
    questionsForClinician: [
      'What resting heart rate range makes sense for my age and activity level?',
      'Could any medications or supplements I take affect my resting pulse?',
      'When would a change in my resting heart rate warrant an in-person check?',
    ],
    sources: [
      { label: 'WHO Cardiovascular Health Topics', url: 'https://www.who.int/health-topics/cardiovascular-diseases' },
      { label: 'CDC Heart Disease Resources', url: 'https://www.cdc.gov/heart-disease/' },
    ],
  },
  {
    id: 'blood-pressure',
    term: 'Blood Pressure (Systolic & Diastolic)',
    aliases: ['hypertension', 'blood pressure', 'systolic', 'diastolic', 'bp'],
    category: 'Cardiovascular Wellness',
    plainExplanation:
      'Blood pressure measures the force of blood pushing against artery walls. It is written as two numbers: systolic (the top number, when the heart contracts) and diastolic (the bottom number, when the heart relaxes between beats). Single readings fluctuate with stress, caffeine, or posture, so clinicians look at patterns over time.',
    unfamiliarTerms: [
      {
        term: 'Systolic Pressure',
        definition: 'Peak pressure inside arteries as the heart pumps blood outward.',
      },
      {
        term: 'Diastolic Pressure',
        definition: 'Resting pressure inside arteries while the heart refills between beats.',
      },
      {
        term: 'mmHg',
        definition: 'Millimeters of mercury, the standard unit used for blood pressure readings.',
      },
    ],
    questionsForClinician: [
      'What blood pressure target is appropriate for me?',
      'How should I prepare and position my arm if I check blood pressure at home?',
      'How many readings over time help give an accurate picture?',
    ],
    sources: [
      { label: 'WHO Hypertension Overview', url: 'https://www.who.int/health-topics/hypertension' },
      { label: 'CDC High Blood Pressure', url: 'https://www.cdc.gov/high-blood-pressure/' },
    ],
  },
  {
    id: 'hba1c',
    term: 'HbA1c (Glycated Hemoglobin)',
    aliases: ['a1c', 'hba1c', 'hemoglobin a1c', 'blood sugar', 'glucose'],
    category: 'Metabolic Education',
    plainExplanation:
      'HbA1c is a blood test that reflects average blood sugar (glucose) levels over roughly the past 2 to 3 months. Because glucose attaches to hemoglobin in red blood cells, measuring the percentage of sugar-coated hemoglobin gives a broader view than a single finger-stick reading.',
    unfamiliarTerms: [
      {
        term: 'Hemoglobin',
        definition: 'The oxygen-carrying protein inside red blood cells.',
      },
      {
        term: 'Glycated',
        definition: 'A molecule that has glucose naturally bound to it in the bloodstream.',
      },
    ],
    questionsForClinician: [
      'How does my HbA1c compare with standard reference targets for my situation?',
      'How often is this measurement usually repeated?',
      'What daily habits or follow-up tests help provide fuller context?',
    ],
    sources: [
      { label: 'CDC Diabetes Testing', url: 'https://www.cdc.gov/diabetes/diabetes-testing/' },
      { label: 'WHO Diabetes Health Topic', url: 'https://www.who.int/health-topics/diabetes' },
    ],
  },
  {
    id: 'sleep-architecture',
    term: 'Sleep Hygiene & Circadian Rhythm',
    aliases: ['insomnia', 'sleep', 'circadian', 'sleep hygiene', 'fatigue'],
    category: 'Sleep & Recovery',
    plainExplanation:
      'Circadian rhythm is your body’s roughly 24-hour internal clock that coordinates sleepiness, alertness, and hormone cycles using light and routine cues. Sleep hygiene refers to daily habits—like consistent wake times, dim evening lighting, and limiting late caffeine—that support steady sleep quality.',
    unfamiliarTerms: [
      {
        term: 'Circadian Rhythm',
        definition: 'Natural physical and behavioral cycles aligned roughly with day and night.',
      },
      {
        term: 'REM / Non-REM Sleep',
        definition: 'Alternating sleep stages involved in physical restoration and memory consolidation.',
      },
    ],
    questionsForClinician: [
      'Could my daytime fatigue relate to sleep timing, stress, or an underlying sleep issue?',
      'Would keeping a two-week sleep log help evaluate my symptoms?',
      'When is a formal sleep evaluation recommended?',
    ],
    sources: [
      { label: 'CDC About Sleep', url: 'https://www.cdc.gov/sleep/about/' },
      { label: 'PubMed Sleep Health Research', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=sleep+hygiene' },
    ],
  },
  {
    id: 'inflammation',
    term: 'Acute vs. Chronic Inflammation',
    aliases: ['inflammation', 'crp', 'inflammatory', 'swelling'],
    category: 'Immune & General Health',
    plainExplanation:
      'Inflammation is the immune system’s natural response to injury, infection, or irritation. Acute inflammation is short-term and helps tissues heal (like redness around a scrape). Chronic inflammation is prolonged, low-grade immune activation that clinicians evaluate using medical history and specific exams.',
    unfamiliarTerms: [
      {
        term: 'Biomarker',
        definition: 'A measurable biological indicator—such as a blood protein—that offers clues alongside symptoms.',
      },
      {
        term: 'Immune Response',
        definition: 'How the body’s defense cells and chemical signals respond to stressors.',
      },
    ],
    questionsForClinician: [
      'What might be driving the symptoms or markers we are discussing?',
      'Are any follow-up tests needed to clarify what is temporary versus ongoing?',
    ],
    sources: [
      { label: 'PubMed Inflammation Overview', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=inflammation+review' },
      { label: 'WHO Health Topics', url: 'https://www.who.int/health-topics/' },
    ],
  },
  {
    id: 'lipid-panel',
    term: 'Lipid Panel (LDL, HDL, Triglycerides)',
    aliases: ['cholesterol', 'lipid', 'ldl', 'hdl', 'triglycerides'],
    category: 'Cardiovascular Wellness',
    plainExplanation:
      'A lipid panel is a blood test measuring different fats (lipids) circulating in your blood, including LDL cholesterol, HDL cholesterol, and triglycerides. Clinicians interpret these numbers together with overall health history rather than looking at any single figure in isolation.',
    unfamiliarTerms: [
      {
        term: 'LDL (Low-Density Lipoprotein)',
        definition: 'Carries cholesterol through the bloodstream; excess levels can build up in vessel walls over time.',
      },
      {
        term: 'HDL (High-Density Lipoprotein)',
        definition: 'Helps transport excess cholesterol back to the liver for processing.',
      },
      {
        term: 'Triglycerides',
        definition: 'A common form of stored energy fat carried in the blood.',
      },
    ],
    questionsForClinician: [
      'How do my lipid numbers fit into my overall cardiovascular picture?',
      'Did I need to fast before this test, and does that affect triglycerides?',
      'What nutrition or movement patterns support healthy lipid balance?',
    ],
    sources: [
      { label: 'CDC About Cholesterol', url: 'https://www.cdc.gov/cholesterol/about/' },
      { label: 'WHO Cardiovascular Topics', url: 'https://www.who.int/health-topics/cardiovascular-diseases' },
    ],
  },
  {
    id: 'clinical-trial',
    term: 'Clinical Trial & Observational Study',
    aliases: ['clinical trial', 'randomized', 'placebo', 'observational', 'eligibility'],
    category: 'Medical Research Literacy',
    plainExplanation:
      'Clinical trials are structured research studies in which volunteers help test whether a new health intervention, screening approach, or behavioral program is safe and effective. Observational studies follow participants’ health over time without assigning a new treatment.',
    unfamiliarTerms: [
      {
        term: 'Eligibility Criteria',
        definition: 'Specific health, age, and history requirements determining who can safely join a study.',
      },
      {
        term: 'Informed Consent',
        definition: 'A detailed process explaining study purpose, risks, benefits, and your right to withdraw at any time.',
      },
    ],
    questionsForClinician: [
      'Could any ongoing studies be relevant to my questions, and what are the potential risks?',
      'How do I verify eligibility with a study coordinator?',
    ],
    sources: [
      { label: 'ClinicalTrials.gov Learn About Studies', url: 'https://clinicaltrials.gov/study-basics/learn-about-studies' },
    ],
  },
];
