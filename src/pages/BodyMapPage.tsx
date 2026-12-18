import React, { Suspense, useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Eye,
  Info,
  Plus,
  RotateCcw,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BODY_REGIONS, BODY_REGION_MAP } from '../data/bodyRegions';
import type { BodyRegionId, SymptomEntry } from '../types/health';
import type { CameraPreset } from '../components/BodyMap3DCanvas';

// Lazy-load Three.js 3D canvas only when Body Map page is opened
const BodyMap3DCanvas = React.lazy(() => import('../components/BodyMap3DCanvas'));

interface BodyMapPageProps {
  symptoms: SymptomEntry[];
  reducedMotion: boolean;
  onAddSymptom: (symptom: Omit<SymptomEntry, 'id'>) => void;
  onDeleteSymptom: (id: string) => void;
}

export const BodyMapPage: React.FC<BodyMapPageProps> = ({
  symptoms,
  reducedMotion,
  onAddSymptom,
  onDeleteSymptom,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<BodyRegionId>('shoulders');
  const [hoveredRegion, setHoveredRegion] = useState<BodyRegionId | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [webglFailed, setWebglFailed] = useState(false);
  const [twoDFacing, setTwoDFacing] = useState<'front' | 'back'>('front');
  const [cameraPresetSignal, setCameraPresetSignal] = useState<{
    preset: CameraPreset;
    seq: number;
  }>({ preset: 'front', seq: 0 });
  const [zoomDeltaSignal, setZoomDeltaSignal] = useState<{ delta: number; seq: number }>({
    delta: 0,
    seq: 0,
  });

  // Symptom form state
  const today = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState('');
  const [date, setDate] = useState(today);
  const [duration, setDuration] = useState('');
  const [severity, setSeverity] = useState(4);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const regionSymptoms = useMemo(
    () =>
      symptoms
        .filter((s) => s.bodyRegion === selectedRegion)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [symptoms, selectedRegion]
  );

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true);
    setViewMode('2d');
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Please enter a symptom description.');
      return;
    }
    if (!duration.trim()) {
      setError('Please specify an approximate duration.');
      return;
    }

    onAddSymptom({
      name: name.trim(),
      date,
      severity,
      duration: duration.trim(),
      bodyRegion: selectedRegion,
      notes: notes.trim() || undefined,
      isDemo: false,
    });

    setName('');
    setDuration('');
    setNotes('');
    setSeverity(4);
    setSavedBanner(
      `Saved to Symptom Journal, Health Timeline, and Visit Brief under "${BODY_REGION_MAP[selectedRegion].label}".`
    );
    setTimeout(() => setSavedBanner(null), 4000);
  };

  const triggerPreset = (preset: CameraPreset) => {
    if (viewMode === '2d' && (preset === 'front' || preset === 'back')) {
      setTwoDFacing(preset);
    }
    setCameraPresetSignal((prev) => ({ preset, seq: prev.seq + 1 }));
  };

  const triggerZoom = (delta: number) => {
    setZoomDeltaSignal((prev) => ({ delta, seq: prev.seq + 1 }));
  };

  const activeInfo = BODY_REGION_MAP[selectedRegion];

  // Interactive 2D SVG Body Map Fallback
  const render2DFallback = () => {
    const regions2D: Array<{
      id: BodyRegionId;
      label: string;
      shapes: Array<{ type: 'rect' | 'circle'; props: Record<string, number> }>;
    }> = [
      { id: 'head', label: 'Head', shapes: [{ type: 'circle', props: { cx: 140, cy: 46, r: 22 } }] },
      { id: 'neck', label: 'Neck', shapes: [{ type: 'rect', props: { x: 128, y: 70, width: 24, height: 22, rx: 6 } }] },
      {
        id: 'shoulders',
        label: 'Shoulders',
        shapes: [
          { type: 'circle', props: { cx: 92, cy: 108, r: 16 } },
          { type: 'circle', props: { cx: 188, cy: 108, r: 16 } },
        ],
      },
      ...(twoDFacing === 'front'
        ? [
            {
              id: 'chest' as BodyRegionId,
              label: 'Chest',
              shapes: [{ type: 'rect' as const, props: { x: 106, y: 96, width: 68, height: 58, rx: 12 } }],
            },
            {
              id: 'abdomen' as BodyRegionId,
              label: 'Abdomen',
              shapes: [{ type: 'rect' as const, props: { x: 110, y: 158, width: 60, height: 48, rx: 10 } }],
            },
          ]
        : [
            {
              id: 'back' as BodyRegionId,
              label: 'Back',
              shapes: [{ type: 'rect' as const, props: { x: 106, y: 96, width: 68, height: 108, rx: 12 } }],
            },
          ]),
      {
        id: 'hips',
        label: 'Hips',
        shapes: [{ type: 'rect', props: { x: 104, y: 210, width: 72, height: 30, rx: 10 } }],
      },
      {
        id: 'arms',
        label: 'Arms',
        shapes: [
          { type: 'rect', props: { x: 64, y: 122, width: 22, height: 92, rx: 10 } },
          { type: 'rect', props: { x: 194, y: 122, width: 22, height: 92, rx: 10 } },
        ],
      },
      {
        id: 'hands',
        label: 'Hands',
        shapes: [
          { type: 'circle', props: { cx: 74, cy: 228, r: 12 } },
          { type: 'circle', props: { cx: 206, cy: 228, r: 12 } },
        ],
      },
      {
        id: 'legs',
        label: 'Legs',
        shapes: [
          { type: 'rect', props: { x: 108, y: 246, width: 26, height: 64, rx: 10 } },
          { type: 'rect', props: { x: 146, y: 246, width: 26, height: 64, rx: 10 } },
          { type: 'rect', props: { x: 110, y: 336, width: 22, height: 64, rx: 9 } },
          { type: 'rect', props: { x: 148, y: 336, width: 22, height: 64, rx: 9 } },
        ],
      },
      {
        id: 'knees',
        label: 'Knees',
        shapes: [
          { type: 'circle', props: { cx: 121, cy: 322, r: 13 } },
          { type: 'circle', props: { cx: 159, cy: 322, r: 13 } },
        ],
      },
      {
        id: 'feet',
        label: 'Feet',
        shapes: [
          { type: 'rect', props: { x: 106, y: 404, width: 30, height: 18, rx: 6 } },
          { type: 'rect', props: { x: 144, y: 404, width: 30, height: 18, rx: 6 } },
        ],
      },
    ];

    return (
      <div className="flex flex-col items-center justify-center py-4">
        <span className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
          2D Holographic Body Map ({twoDFacing === 'front' ? 'Front View' : 'Back View'})
        </span>
        <svg viewBox="0 0 280 440" className="h-[440px] w-auto max-w-full" role="img" aria-label="2D Interactive Body Map">
          {regions2D.map((reg) => {
            const isSel = selectedRegion === reg.id;
            const isHov = hoveredRegion === reg.id;
            const fill = isSel
              ? 'rgba(245, 198, 108, 0.45)'
              : isHov
              ? 'rgba(34, 211, 238, 0.38)'
              : 'rgba(56, 189, 248, 0.16)';
            const stroke = isSel ? '#FDE68A' : isHov ? '#22D3EE' : '#7DD3FC';

            return (
              <g
                key={reg.id}
                onClick={() => setSelectedRegion(reg.id)}
                onMouseEnter={() => setHoveredRegion(reg.id)}
                onMouseLeave={() => setHoveredRegion(null)}
                className="cursor-pointer transition-all"
              >
                {reg.shapes.map((s, idx) =>
                  s.type === 'circle' ? (
                    <circle
                      key={idx}
                      cx={s.props.cx}
                      cy={s.props.cy}
                      r={s.props.r}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSel ? 2.2 : 1.4}
                    />
                  ) : (
                    <rect
                      key={idx}
                      x={s.props.x}
                      y={s.props.y}
                      width={s.props.width}
                      height={s.props.height}
                      rx={s.props.rx}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSel ? 2.2 : 1.4}
                    />
                  )
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Safety notice */}
      <div className="rounded-2xl border border-cyan-400/35 bg-cyan-50/90 dark:bg-slate-900/80 p-5 flex items-start gap-3 shadow-sm">
        <Info className="h-5 w-5 shrink-0 text-cyan-700 dark:text-cyan-300 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <strong>Interactive Anatomical Symptom Logging:</strong> Rotate or select any body region to log where a physical sensation occurred. PulseNest records region tags strictly for factual tracking and clinician preparation—it never infers a medical diagnosis from a selected body region.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-7 xl:grid-cols-12">
        {/* Left: 3D / 2D Holographic Body Viewer */}
        <div className="xl:col-span-7 rounded-2xl border border-amber-300/30 dark:border-amber-300/25 bg-[#090d1a] text-slate-100 p-6 shadow-lg space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-50 flex items-center gap-2">
                <Box className="h-5 w-5 text-cyan-300" />
                3D Holographic Body Map
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Drag to rotate 360° · Hover (<span className="text-cyan-300">cyan</span>) · Selected (<span className="text-amber-300">gold</span>)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!webglFailed && (
                <button
                  type="button"
                  onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-400/20 transition"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {viewMode === '3d' ? 'Switch to 2D View' : 'Switch to 3D View'}
                </button>
              )}
              <button
                type="button"
                onClick={() => triggerPreset('front')}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-300/40"
              >
                Front View
              </button>
              <button
                type="button"
                onClick={() => triggerPreset('back')}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-300/40"
              >
                Back View
              </button>
              {viewMode === '3d' && (
                <>
                  <button
                    type="button"
                    onClick={() => triggerZoom(-0.55)}
                    aria-label="Zoom in"
                    className="rounded-xl border border-white/15 bg-white/5 p-1.5 text-slate-200 hover:border-cyan-300/50"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerZoom(0.55)}
                    aria-label="Zoom out"
                    className="rounded-xl border border-white/15 bg-white/5 p-1.5 text-slate-200 hover:border-cyan-300/50"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => triggerPreset('reset')}
                aria-label="Reset camera view"
                className="rounded-xl border border-white/15 bg-white/5 p-1.5 text-slate-200 hover:border-amber-300/50"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {webglFailed && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-950/40 p-3 text-xs text-amber-200 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>WebGL 3D rendering is unavailable in this browser context. Using interactive 2D Body Map fallback.</span>
            </div>
          )}

          <div className="relative rounded-2xl border border-cyan-500/20 bg-[radial-gradient(circle_at_50%_45%,rgba(14,116,144,0.22),rgba(9,13,26,0.96))] overflow-hidden">
            {viewMode === '3d' && !webglFailed ? (
              <Suspense
                fallback={
                  <div className="flex h-[500px] items-center justify-center text-sm text-cyan-200">
                    Loading interactive 3D body map...
                  </div>
                }
              >
                <BodyMap3DCanvas
                  selectedRegion={selectedRegion}
                  hoveredRegion={hoveredRegion}
                  onSelectRegion={setSelectedRegion}
                  onHoverRegion={setHoveredRegion}
                  cameraPresetSignal={cameraPresetSignal}
                  zoomDeltaSignal={zoomDeltaSignal}
                  reducedMotion={reducedMotion}
                  onWebGLError={handleWebGLError}
                />
              </Suspense>
            ) : (
              render2DFallback()
            )}

            <div className="pointer-events-none absolute bottom-3 left-3 rounded-xl border border-amber-300/35 bg-slate-950/80 px-3.5 py-2 backdrop-blur-md">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Selected Region
              </div>
              <div className="text-sm font-bold text-slate-50">{activeInfo.label}</div>
              <div className="text-[11px] text-slate-400">{activeInfo.description}</div>
            </div>
          </div>

          {/* Accessible Keyboard Region Buttons */}
          <div>
            <p className="text-xs font-semibold text-slate-400 mb-2.5">
              Accessible Region Controls (Keyboard &amp; Screen-Reader Friendly):
            </p>
            <div className="flex flex-wrap gap-2">
              {BODY_REGIONS.map((reg) => {
                const active = selectedRegion === reg.id;
                const count = symptoms.filter((s) => s.bodyRegion === reg.id).length;
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setSelectedRegion(reg.id)}
                    onMouseEnter={() => setHoveredRegion(reg.id)}
                    onMouseLeave={() => setHoveredRegion(null)}
                    aria-pressed={active}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                      active
                        ? 'bg-amber-300 text-slate-950 shadow-[0_0_16px_rgba(245,198,108,0.4)]'
                        : 'border border-white/15 bg-white/5 text-slate-200 hover:border-cyan-300/60 hover:text-cyan-200'
                    }`}
                  >
                    {reg.label}
                    {count > 0 && (
                      <span
                        className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                          active ? 'bg-slate-900/15 text-slate-950' : 'bg-white/10 text-amber-200'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Symptom Form & Selected Region History */}
        <div className="xl:col-span-5 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200/80 dark:border-amber-300/20 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-4"
          >
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Log Symptom for {activeInfo.label}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Saves directly to your Symptom Journal, Health Timeline, and Visit Brief.
              </p>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/50 p-3 text-xs text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            {savedBanner && (
              <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 p-3 text-xs text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{savedBanner}</span>
              </div>
            )}

            <div>
              <label htmlFor="bm-region" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Body Region
              </label>
              <select
                id="bm-region"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value as BodyRegionId)}
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-amber-400 focus:outline-none"
              >
                {BODY_REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bm-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Symptom Name
              </label>
              <input
                id="bm-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`e.g., ${activeInfo.label} tightness or soreness`}
                maxLength={120}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="bm-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Date
                </label>
                <input
                  id="bm-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="bm-duration" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Duration
                </label>
                <input
                  id="bm-duration"
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g., 45 minutes"
                  maxLength={60}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="bm-sev" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Severity (1 to 10)
                </label>
                <span className="rounded-full bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:text-amber-200">
                  {severity} / 10
                </span>
              </div>
              <input
                id="bm-sev"
                type="range"
                min={1}
                max={10}
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                className="mt-2 w-full accent-amber-400"
              />
            </div>

            <div>
              <label htmlFor="bm-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Optional Notes
              </label>
              <textarea
                id="bm-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={300}
                placeholder="Context, triggers, or what helped ease it"
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition"
            >
              <Plus className="h-4 w-4" />
              Save Symptom
            </button>
          </form>

          {/* Previous Entries for Selected Region */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Previous Entries for {activeInfo.label} ({regionSymptoms.length})
            </h3>

            {regionSymptoms.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                No symptoms logged for {activeInfo.label} yet.
              </p>
            ) : (
              <div className="space-y-3">
                {regionSymptoms.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3.5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {entry.name}
                        </span>
                        <span className="rounded-full bg-amber-100 dark:bg-amber-950/70 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                          {entry.severity}/10
                        </span>
                        {entry.isDemo && (
                          <span className="rounded-md bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                            Demo
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {entry.date} · Duration: {entry.duration}
                      </p>
                      {entry.notes && (
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          {entry.notes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSymptom(entry.id)}
                      aria-label={`Delete ${entry.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
