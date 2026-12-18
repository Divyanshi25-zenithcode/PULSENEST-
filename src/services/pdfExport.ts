import { jsPDF } from 'jspdf';
import type { SymptomEntry, WellnessEntry } from '../types/health';

export interface VisitBriefPayload {
  generatedAt: string;
  selectedWellness: WellnessEntry[];
  selectedSymptoms: SymptomEntry[];
  concerns: string;
  questions: string[];
}

export function buildVisitBriefText(payload: VisitBriefPayload): string {
  const lines: string[] = [];
  lines.push('PULSENEST — DOCTOR VISIT PREPARATION BRIEF');
  lines.push('Tagline: Your health, clearly understood.');
  lines.push(`Prepared on: ${new Date(payload.generatedAt).toLocaleString()}`);
  lines.push('Notice: Educational self-tracking summary only. Does not constitute a medical diagnosis.');
  lines.push('='.repeat(64));
  lines.push('');

  lines.push('1. WELLNESS TRENDS & SELECTED LOGS');
  if (payload.selectedWellness.length === 0) {
    lines.push('  No wellness entries selected for this brief.');
  } else {
    const count = payload.selectedWellness.length;
    const avgHr = Math.round(
      payload.selectedWellness.reduce((acc, e) => acc + e.heartRateBpm, 0) / count
    );
    const avgSleep = (
      payload.selectedWellness.reduce((acc, e) => acc + e.sleepHours, 0) / count
    ).toFixed(1);
    const avgActivity = Math.round(
      payload.selectedWellness.reduce((acc, e) => acc + e.activityMinutes, 0) / count
    );
    const avgEnergy = (
      payload.selectedWellness.reduce((acc, e) => acc + e.energyLevel, 0) / count
    ).toFixed(1);

    lines.push(
      `  Summary across ${count} selected log(s): Avg Heart Rate ${avgHr} bpm | Avg Sleep ${avgSleep} hrs | Avg Activity ${avgActivity} min/day | Avg Energy ${avgEnergy}/10`
    );
    lines.push('');
    payload.selectedWellness.forEach((entry) => {
      const dateLabel = new Date(entry.timestamp).toLocaleString();
      lines.push(
        `  - ${dateLabel}: HR ${entry.heartRateBpm} bpm, Sleep ${entry.sleepHours} hrs, Activity ${entry.activityMinutes} min, Energy ${entry.energyLevel}/10${entry.notes ? ` | Note: ${entry.notes}` : ''}`
      );
    });
  }

  lines.push('');
  lines.push('2. RECORDED SYMPTOMS (FACTUAL HISTORY)');
  if (payload.selectedSymptoms.length === 0) {
    lines.push('  No symptom entries selected for this brief.');
  } else {
    payload.selectedSymptoms.forEach((s) => {
      lines.push(
        `  - ${s.date} | ${s.name}${s.bodyRegion ? ` (Region: ${s.bodyRegion})` : ''} | Self-rated severity: ${s.severity}/10 | Duration: ${s.duration}${s.notes ? ` | Notes: ${s.notes}` : ''}`
      );
    });
  }

  lines.push('');
  lines.push('3. PERSONAL NOTES & CONCERNS');
  lines.push(payload.concerns.trim() ? `  ${payload.concerns.trim()}` : '  None added.');

  lines.push('');
  lines.push('4. QUESTIONS TO DISCUSS WITH MY HEALTHCARE PROFESSIONAL');
  if (payload.questions.length === 0) {
    lines.push('  None added.');
  } else {
    payload.questions.forEach((q, idx) => {
      lines.push(`  ${idx + 1}. ${q}`);
    });
  }

  lines.push('');
  lines.push('-'.repeat(64));
  lines.push('Generated locally in PulseNest. No data was automatically shared externally.');

  return lines.join('\n');
}

export function downloadVisitBriefTxt(payload: VisitBriefPayload): void {
  const content = buildVisitBriefText(payload);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pulsenest-visit-brief-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadVisitBriefPdf(payload: VisitBriefPayload): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const text = buildVisitBriefText(payload);
  const margin = 44;
  const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text('PulseNest — Doctor Visit Preparation Brief', margin, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Your health, clearly understood. | Educational self-tracking summary (non-diagnostic)', margin, 64);

  doc.setDrawColor(203, 213, 225);
  doc.line(margin, 74, margin + maxWidth, 74);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);

  const rawLines = text.split('\n').slice(5);
  let y = 94;
  for (const rawLine of rawLines) {
    const wrapped = doc.splitTextToSize(rawLine || ' ', maxWidth) as string[];
    for (const line of wrapped) {
      if (y > pageHeight - 48) {
        doc.addPage();
        y = 48;
      }
      doc.text(line, margin, y);
      y += 14;
    }
  }

  doc.save(`pulsenest-visit-brief-${new Date().toISOString().slice(0, 10)}.pdf`);
}
