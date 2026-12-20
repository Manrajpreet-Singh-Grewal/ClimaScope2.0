import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, X } from 'lucide-react';
import type { ClaimAnalysisResponse } from '../../../lib/schemas';
import { useToast } from '../ui/ToastProvider';

interface ExportProjectModalProps {
  open: boolean;
  onClose: () => void;
  analysis: ClaimAnalysisResponse | null;
}

export function ExportProjectModal({ open, onClose, analysis }: ExportProjectModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);
  const { pushToast } = useToast();

  const markdownPack = analysis
    ? [
        `# ClimaScope Fact-Check Card: ${analysis.city.name}`,
        '',
        `**Claim:** "${analysis.claim}"`,
        `**Verdict:** ${analysis.verdict}`,
        `**Summary:** ${analysis.verdictSummary}`,
        '',
        '## Verified Deterministic Metrics',
        `- Period: ${analysis.periodLabel} (${analysis.stats.count} years, ${analysis.seasonLabel})`,
        `- Baseline Average (${analysis.stats.baselinePeriod}): ${analysis.stats.baselineAvg}${analysis.unit}`,
        `- Recent Average (${analysis.stats.recentPeriod}): ${analysis.stats.recentAvg}${analysis.unit}`,
        `- Net Change: ${analysis.stats.totalChange >= 0 ? '+' : ''}${analysis.stats.totalChange}${analysis.unit}`,
        `- OLS Trend Slope: ${analysis.stats.slopePerDecade >= 0 ? '+' : ''}${analysis.stats.slopePerDecade}${analysis.unit} per decade (R² = ${analysis.stats.rSquared})`,
        `- Highest Year: ${analysis.stats.highest.year} (${analysis.stats.highest.value}${analysis.unit})`,
        `- Lowest Year: ${analysis.stats.lowest.year} (${analysis.stats.lowest.value}${analysis.unit})`,
        '',
        '## Attribution & Data Honesty',
        `- Source: Open-Meteo Historical Weather API (CC BY 4.0) · Copernicus ERA5 (${analysis.audit.modelPinned})`,
        `- Grid Size: ${analysis.audit.gridResolution} · Lag: ${analysis.audit.dataLag}`,
        '- Additional live feeds: NASA LaRC POWER, NOAA SWPC, NASA EONET v3',
      ].join('\n')
    : '';

  useEffect(() => {
    if (!open || !analysis || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Background
    ctx.fillStyle = '#04070D';
    ctx.fillRect(0, 0, w, h);

    // Subtle border
    ctx.strokeStyle = 'rgba(34,211,238,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Header
    ctx.fillStyle = '#22D3EE';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText('CLIMASCOPE · OPEN-SCIENCE FACT-CHECK CARD', 44, 64);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 32px "Outfit", sans-serif';
    const claimLine = analysis.claim.length > 52 ? `${analysis.claim.slice(0, 52)}...` : analysis.claim;
    ctx.fillText(`"${claimLine}"`, 44, 114);

    // Verdict stamp
    const stampColor =
      analysis.verdict === 'VERIFIED'
        ? '#10B981'
        : analysis.verdict === 'REFUTED' || analysis.verdict === 'CHERRY_PICKED'
          ? '#F43F5E'
          : '#F59E0B';
    ctx.fillStyle = stampColor;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(`${analysis.verdict} · ${analysis.city.name} (${analysis.periodLabel})`, 44, 158);

    // Draw line chart inside card
    const plotX = 56;
    const plotY = 195;
    const plotW = w - 112;
    const plotH = 220;
    ctx.fillStyle = '#0A101D';
    ctx.fillRect(plotX, plotY, plotW, plotH);
    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(plotX, plotY, plotW, plotH);

    const vals = analysis.series.map((p) => p.value);
    const minV = Math.min(...vals) - 0.5;
    const maxV = Math.max(...vals) + 0.5;
    const range = Math.max(0.5, maxV - minV);

    ctx.beginPath();
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 3;
    analysis.series.forEach((pt, idx) => {
      const px = plotX + 18 + (idx / Math.max(1, analysis.series.length - 1)) * (plotW - 36);
      const py = plotY + plotH - 22 - ((pt.value - minV) / range) * (plotH - 44);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Stats Footer
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(
      `Baseline: ${analysis.stats.baselineAvg}${analysis.unit}   Recent: ${analysis.stats.recentAvg}${analysis.unit}   Slope: ${analysis.stats.slopePerDecade >= 0 ? '+' : ''}${analysis.stats.slopePerDecade}${analysis.unit}/dec`,
      44,
      460,
    );

    ctx.fillStyle = '#64748B';
    ctx.font = '400 14px "JetBrains Mono", monospace';
    ctx.fillText(
      'Data: Open-Meteo (CC BY 4.0) · Copernicus ERA5 (models=era5) · NASA POWER · NOAA SWPC · NASA EONET',
      44,
      502,
    );
  }, [open, analysis]);

  const handleDownloadPng = () => {
    if (!canvasRef.current || !analysis) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `climascope-${analysis.city.name.toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
    pushToast('PNG project card downloaded.', 'success');
  };

  const handleCopyMarkdown = async () => {
    if (!markdownPack) return;
    try {
      await navigator.clipboard.writeText(markdownPack);
      setCopied(true);
      pushToast('Citation pack copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      pushToast('Could not access clipboard — please select and copy the text below.', 'warning');
    }
  };

  return (
    <AnimatePresence>
      {open && analysis && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Export Project Card"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0A101D] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#F8FAFC]">Export Project Card</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Shareable PNG visual + full open-science citation pack for school projects.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close export modal"
                onClick={onClose}
                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#04070D]">
              <canvas
                ref={canvasRef}
                width={960}
                height={540}
                className="h-auto w-full block"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-2 rounded-xl bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#04070D] hover:bg-[#38E1FB] transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download PNG Card
              </button>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-100 hover:border-emerald-400/50 transition-colors cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy Markdown Citation'}
              </button>
            </div>

            <pre className="mt-4 max-h-48 overflow-auto rounded-xl border border-slate-800 bg-[#04070D] p-3 font-mono text-[11px] text-slate-300 whitespace-pre-wrap">
              {markdownPack}
            </pre>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
