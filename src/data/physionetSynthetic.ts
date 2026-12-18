import type { PhysioNetSamplePoint } from '../types/health';

/**
 * Clearly labeled synthetic physiological time-series inspired by open PhysioNet
 * resting/nocturnal multimodal educational datasets (e.g., Fantasia / open ECG+respiration demos).
 * Contains ZERO real patient data or credentialed records.
 */
export const SYNTHETIC_PHYSIONET_SERIES: PhysioNetSamplePoint[] = Array.from({ length: 24 }, (_, i) => {
  const minute = i * 15;
  const hour = Math.floor(minute / 60);
  const mins = minute % 60;
  const timeLabel = `${String(hour).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

  // Smooth synthetic nocturnal autonomic cycle
  const cycle = Math.sin(i * 0.55);
  const deepPhase = Math.cos(i * 0.28);

  return {
    minute,
    timeLabel,
    heartRateBpm: Math.round(62 + cycle * 5 - deepPhase * 3),
    hrvRmssdMs: Math.round(48 + deepPhase * 12 - cycle * 4),
    respiratoryRate: Number((14.2 + cycle * 1.1).toFixed(1)),
    spo2Percent: Number((97.8 + deepPhase * 0.6).toFixed(1)),
  };
});

export const PHYSIONET_METADATA = {
  portalUrl: 'https://physionet.org/',
  openExamplesUrl: 'https://physionet.org/about/database/#open-access',
  credentialingUrl: 'https://physionet.org/about/citi-course/',
  datasetTitle: 'Synthetic Multimodal Resting Physiology Demonstration (Inspired by Open PhysioNet Waveforms)',
  licenseLabel: 'Synthetic Educational Demo (Modeled after Open Data Commons Attribution License v1.0 / CC0 open educational examples)',
  accessExplanation:
    'PhysioNet hosts three tiers of datasets: Open Access (publicly downloadable with open licenses), Restricted Access, and Credentialed Access (such as MIMIC clinical databases). Credentialed datasets require identity verification, human-subjects research training (CITI), and signing a Data Use Agreement. PulseNest never downloads or exposes credentialed patient records—this explorer visualizes purely synthetic physiological waveforms.',
};
