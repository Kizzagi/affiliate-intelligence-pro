import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { EvidenceLevel } from '../../types';

export const EVIDENCE_META: Record<
  EvidenceLevel,
  { label: string; shortLabel: string; className: string }
> = {
  dato_observado: {
    label: '[Dato Observado]',
    shortLabel: 'Dato Observado',
    className: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  interpretacion: {
    label: '[Interpretación]',
    shortLabel: 'Interpretación',
    className: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  hipotesis: {
    label: '[Hipótesis a Validar]',
    shortLabel: 'Hipótesis a Validar',
    className: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  resultado_comprobado: {
    label: '[Resultado Comprobado]',
    shortLabel: 'Resultado Comprobado',
    className: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
};

export const EvidenceBadge: React.FC<{ level: EvidenceLevel; className?: string }> = ({
  level,
  className = '',
}) => {
  const meta = EVIDENCE_META[level];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-medium border ${meta.className} ${className}`}
    >
      {meta.label}
    </span>
  );
};

export const EvidenceSelect: React.FC<{
  value: EvidenceLevel;
  onChange: (level: EvidenceLevel) => void;
  label?: string;
}> = ({ value, onChange, label = 'Nivel de Evidencia' }) => (
  <div>
    <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
    <select
      className="input-dark"
      value={value}
      onChange={(e) => onChange(e.target.value as EvidenceLevel)}
    >
      <option value="dato_observado">[Dato Observado] — Hecho verificable directo</option>
      <option value="interpretacion">[Interpretación] — Lectura analítica propia</option>
      <option value="hipotesis">[Hipótesis a Validar] — Supuesto por testear</option>
      <option value="resultado_comprobado">[Resultado Comprobado] — Validado con métricas reales</option>
    </select>
  </div>
);

export const MethodologicalNotice: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => (
  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-amber-100/90 text-xs leading-relaxed">
    <AlertTriangle className="w-4 h-4 text-[#E5BE5C] shrink-0 mt-0.5" />
    <div>
      <span className="font-semibold text-[#E5BE5C]">{title}: </span>
      <span>{children}</span>
    </div>
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}> = ({ open, onClose, title, subtitle, children, maxWidthClass = 'max-w-2xl' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col bg-[#0A101F] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-100">{title}</h3>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const KpiCard: React.FC<{
  label: string;
  value: string;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: 'gold' | 'emerald' | 'sky' | 'red' | 'slate';
}> = ({ label, value, sublabel, icon, accent = 'slate' }) => {
  const accentMap = {
    gold: 'text-[#E5BE5C] bg-[#D4AF37]/10 border-[#D4AF37]/25',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    sky: 'text-sky-400 bg-sky-500/10 border-sky-500/25',
    red: 'text-red-400 bg-red-500/10 border-red-500/25',
    slate: 'text-slate-300 bg-slate-800/70 border-slate-700/60',
  };

  return (
    <div className="card-surface p-4 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</span>
        <div className={`p-2 rounded-lg border ${accentMap[accent]}`}>{icon}</div>
      </div>
      <div>
        <div className="text-2xl font-bold font-mono text-slate-100 tracking-tight">{value}</div>
        {sublabel && <p className="text-xs text-slate-400 mt-1">{sublabel}</p>}
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="card-surface p-8 text-center flex flex-col items-center justify-center gap-3 border-dashed">
    <h4 className="text-sm font-semibold text-slate-200">{title}</h4>
    <p className="text-xs text-slate-400 max-w-md">{description}</p>
    {action && <div className="mt-1">{action}</div>}
  </div>
);
