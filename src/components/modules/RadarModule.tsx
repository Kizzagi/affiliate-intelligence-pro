import React from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { EvidenceLevel, Infoproduct, OpportunityRadar, RadarCriterionKey } from '../../types';
import { evaluateRadar, RADAR_CRITERIA_META } from '../../utils/calculations';
import { createDefaultRadar } from '../../data/demoData';
import { EmptyState, EvidenceBadge, EvidenceSelect, MethodologicalNotice } from '../ui/SharedUI';

interface RadarModuleProps {
  activeProduct: Infoproduct | null;
  radar?: OpportunityRadar;
  onUpdateRadar: (radar: OpportunityRadar) => void;
}

export const RadarModule: React.FC<RadarModuleProps> = ({
  activeProduct,
  radar,
  onUpdateRadar,
}) => {
  if (!activeProduct) {
    return (
      <EmptyState
        title="Sin infoproducto activo"
        description="Selecciona o crea un infoproducto en el menú lateral para evaluar su Radar de Oportunidades."
      />
    );
  }

  const currentRadar = radar ?? createDefaultRadar(activeProduct.id);
  const evaluation = evaluateRadar(currentRadar);

  const handleCriterionChange = (
    key: RadarCriterionKey,
    patch: Partial<{ score: number; note: string; evidenceLevel: EvidenceLevel }>
  ) => {
    const updated: OpportunityRadar = {
      ...currentRadar,
      updatedAt: new Date().toISOString(),
      criteria: {
        ...currentRadar.criteria,
        [key]: {
          ...currentRadar.criteria[key],
          ...patch,
        },
      },
    };
    onUpdateRadar(updated);
  };

  const chartData = evaluation.breakdown.map((b) => ({
    subject: b.label.split(' ')[0],
    fullLabel: b.label,
    puntaje: b.score,
  }));

  const toneClasses = {
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    gold: 'bg-[#D4AF37]/15 text-[#E5BE5C] border-[#D4AF37]/35',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    red: 'bg-red-500/15 text-red-300 border-red-500/30',
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-mono uppercase tracking-wider text-[#E5BE5C]">
          Módulo 1 • Evaluación Estructurada
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
          Radar de Oportunidades (0–100) — {activeProduct.name}
        </h1>
      </div>

      <MethodologicalNotice title="Advertencia Metodológica (Anti-Alucinación)">
        La puntuación del Radar (0–100) es una herramienta de priorización basada en tus criterios y
        evidencia actual. <strong>Un puntaje alto NO garantiza ventas ni rentabilidad.</strong> Toda
        oportunidad debe validarse posteriormente con tráfico real y control de métricas en el Módulo 9.
      </MethodologicalNotice>

      {/* Score Summary + Radar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-2 card-surface p-5 flex flex-col justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-wider text-slate-400 font-medium">
              Puntuación Ponderada Total
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-5xl font-bold font-mono text-[#E5BE5C]">
                {evaluation.totalScore}
              </span>
              <span className="text-lg font-mono text-slate-500">/ 100</span>
            </div>
            <div className="mt-3">
              <span
                className={`inline-flex px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                  toneClasses[evaluation.verdictTone]
                }`}
              >
                {evaluation.verdict}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-800/80">
            <div className="text-xs font-semibold text-slate-300">Desglose de pesos (100%)</div>
            <div className="space-y-1.5">
              {evaluation.breakdown.map((b) => (
                <div key={b.key} className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 truncate pr-2">
                    {b.label} ({b.weightPercent}%)
                  </span>
                  <span className="font-mono text-slate-200 shrink-0">
                    {b.score}/100 <span className="text-slate-500">→</span>{' '}
                    <span className="text-[#E5BE5C]">{b.weightedPoints} pts</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 card-surface p-5">
          <h2 className="text-sm font-semibold text-slate-100 mb-2">
            Perfil Visual de los 8 Criterios
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={chartData}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={11} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A101F',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Radar
                  name="Puntaje"
                  dataKey="puntaje"
                  stroke="#D4AF37"
                  fill="#D4AF37"
                  fillOpacity={0.28}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 8 Criterios Editables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {RADAR_CRITERIA_META.map((meta) => {
          const entry = currentRadar.criteria[meta.key];
          return (
            <div key={meta.key} className="card-surface p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-slate-100">{meta.label}</h3>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                      Peso {Math.round(meta.weight * 100)}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{meta.description}</p>
                </div>
                <span className="text-lg font-bold font-mono text-[#E5BE5C] shrink-0">
                  {entry.score}
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={entry.score}
                onChange={(e) =>
                  handleCriterionChange(meta.key, { score: Number(e.target.value) })
                }
                className="w-full accent-[#D4AF37] cursor-pointer"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                <EvidenceSelect
                  label="Base de esta calificación"
                  value={entry.evidenceLevel}
                  onChange={(level) => handleCriterionChange(meta.key, { evidenceLevel: level })}
                />
                <div className="flex justify-start sm:justify-end pb-1">
                  <EvidenceBadge level={entry.evidenceLevel} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Nota justificativa
                </label>
                <textarea
                  rows={2}
                  className="input-dark text-xs"
                  placeholder="Explica qué observaste o qué hipótesis respalda este puntaje..."
                  value={entry.note}
                  onChange={(e) => handleCriterionChange(meta.key, { note: e.target.value })}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
