import type { BodyRegionId, BodyRegionInfo } from '../types/health';

export const BODY_REGIONS: BodyRegionInfo[] = [
  { id: 'head', label: 'Head', description: 'Cranial, temple, forehead, or sinus region' },
  { id: 'neck', label: 'Neck', description: 'Cervical and throat area' },
  { id: 'shoulders', label: 'Shoulders', description: 'Left & right shoulder joints and upper trapezius' },
  { id: 'chest', label: 'Chest', description: 'Anterior upper torso and ribcage area' },
  { id: 'back', label: 'Back', description: 'Upper, mid, and lower posterior spine/musculature' },
  { id: 'abdomen', label: 'Abdomen', description: 'Midsection and core region' },
  { id: 'arms', label: 'Arms', description: 'Upper arms, elbows, and forearms' },
  { id: 'hands', label: 'Hands', description: 'Wrists, palms, and fingers' },
  { id: 'hips', label: 'Hips', description: 'Pelvic and hip joint region' },
  { id: 'legs', label: 'Legs', description: 'Thighs, calves, and shins' },
  { id: 'knees', label: 'Knees', description: 'Left and right knee joints' },
  { id: 'feet', label: 'Feet', description: 'Ankles, arches, heels, and toes' },
];

export const BODY_REGION_MAP: Record<BodyRegionId, BodyRegionInfo> = BODY_REGIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<BodyRegionId, BodyRegionInfo>
);
