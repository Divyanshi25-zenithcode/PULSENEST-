export interface CuratedTopicCard {
  id: string;
  organization: 'WHO' | 'CDC';
  title: string;
  summary: string;
  url: string;
  tag: string;
}

export const CURATED_RESOURCE_LINKS: CuratedTopicCard[] = [
  {
    id: 'who-all',
    organization: 'WHO',
    title: 'WHO Global Health Topics Directory',
    summary: 'Authoritative World Health Organization fact sheets, global guidance, and condition overviews.',
    url: 'https://www.who.int/health-topics/',
    tag: 'Global Guidance',
  },
  {
    id: 'who-mental',
    organization: 'WHO',
    title: 'Mental Health & Stress Support',
    summary: 'Evidence-informed WHO resources on emotional wellbeing, stress resilience, and community support.',
    url: 'https://www.who.int/health-topics/mental-health',
    tag: 'Mental Wellbeing',
  },
  {
    id: 'who-activity',
    organization: 'WHO',
    title: 'Physical Activity Guidelines',
    summary: 'Global recommendations on weekly aerobic movement, muscle strengthening, and sedentary time.',
    url: 'https://www.who.int/health-topics/physical-activity',
    tag: 'Movement',
  },
  {
    id: 'who-cardio',
    organization: 'WHO',
    title: 'Cardiovascular Health Education',
    summary: 'Public health overview on blood pressure awareness, nutrition, and cardiovascular prevention.',
    url: 'https://www.who.int/health-topics/cardiovascular-diseases',
    tag: 'Heart Health',
  },
  {
    id: 'cdc-all',
    organization: 'CDC',
    title: 'CDC Health Topics A–Z',
    summary: 'Centers for Disease Control and Prevention reference guides on conditions, prevention, and healthy living.',
    url: 'https://www.cdc.gov/health-topics.html',
    tag: 'Public Health',
  },
  {
    id: 'cdc-sleep',
    organization: 'CDC',
    title: 'CDC Sleep & Sleep Disorders',
    summary: 'Guidance on recommended sleep duration by age, circadian habits, and when to talk with a clinician.',
    url: 'https://www.cdc.gov/sleep/about/',
    tag: 'Sleep Health',
  },
  {
    id: 'cdc-nutrition',
    organization: 'CDC',
    title: 'CDC Healthy Eating & Nutrition',
    summary: 'Practical, evidence-based dietary patterns for sustainable daily energy and long-term wellness.',
    url: 'https://www.cdc.gov/nutrition/',
    tag: 'Nutrition',
  },
  {
    id: 'cdc-chronic',
    organization: 'CDC',
    title: 'Chronic Disease Prevention',
    summary: 'How regular checkups, movement, and health tracking support proactive clinician conversations.',
    url: 'https://www.cdc.gov/chronic-disease/',
    tag: 'Prevention',
  },
];
