import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorAlertProps {
  code?: string;
  title?: string;
  message: string;
  onRetry?: () => void;
  tone?: 'rose' | 'amber';
}

export function ErrorAlert({ code, title, message, onRetry, tone = 'rose' }: ErrorAlertProps) {
  const isAmber = tone === 'amber';

  return (
    <div
      role="alert"
      className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${
        isAmber
          ? 'border-amber-500/35 bg-amber-950/25 text-amber-100'
          : 'border-rose-500/35 bg-rose-950/25 text-rose-100'
      }`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <AlertTriangle
          className={`h-5 w-5 shrink-0 mt-0.5 ${isAmber ? 'text-amber-400' : 'text-rose-400'}`}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold">
              {title ?? (isAmber ? 'Data Range Notice' : 'Could not complete query')}
            </p>
            {code && (
              <span className="font-mono text-[11px] text-slate-300 opacity-80">{code}</span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-200/90 leading-relaxed">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-600/60 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}
