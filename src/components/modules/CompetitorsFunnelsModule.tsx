import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  ExternalLink,
  Swords,
  GitBranch,
  ArrowRight,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  Competitor,
  EvidenceLevel,
  FunnelStage,
  FunnelStep,
  Infoproduct,
} from '../../types';
import { formatCurrency, generateId } from '../../utils/calculations';
import { EmptyState, EvidenceBadge, EvidenceSelect, Modal } from '../ui/SharedUI';

interface CompetitorsFunnelsModuleProps {
  activeProduct: Infoproduct | null;
  competitors: Competitor[];
  funnelSteps: FunnelStep[];
  onAddCompetitor: (comp: Competitor) => void;
  onDeleteCompetitor: (id: string) => void;
  onAddFunnelStep: (step: FunnelStep) => void;
  onDeleteFunnelStep: (id: string) => void;
}

const FUNNEL_STAGES: FunnelStage[] = [
  'Anuncio',
  'Landing Page',
  'Lead Magnet',
  'Página de Ventas',
  'Bonos',
  'Checkout',
  'Upsells',
  'Seguimiento / WhatsApp',
];

export const CompetitorsFunnelsModule: React.FC<CompetitorsFunnelsModuleProps> = ({
  activeProduct,
  competitors,
  funnelSteps,
  onAddCompetitor,
  onDeleteCompetitor,
  onAddFunnelStep,
  onDeleteFunnelStep,
}) => {
  const [subTab, setSubTab] = useState<'competitors' | 'funnels'>('competitors');
  const [compModalOpen, setCompModalOpen] = useState(false);
  const [funnelModalOpen, setFunnelModalOpen] = useState(false);
  const [selectedFunnelOwner, setSelectedFunnelOwner] = useState<string>('all');

  const [compForm, setCompForm] = useState({
    name: '',
    url: '',
    promise: '',
    priceUsd: 97,
    bonuses: '',
    guarantee: '7 días',
    channels: '',
    strengths: '',
    weaknesses: '',
    evidenceLevel: 'dato_observado' as EvidenceLevel,
  });

  const [stepForm, setStepForm] = useState({
    competitorName: '',
    stage: 'Anuncio' as FunnelStage,
    url: '',
    summary: '',
    persuasionElements: '',
    frictionPoints: '',
    evidenceLevel: 'dato_observado' as EvidenceLevel,
  });

  const funnelOwners = useMemo(() => {
    const set = new Set<string>();
    funnelSteps.forEach((s) => set.add(s.competitorName));
    return Array.from(set);
  }, [funnelSteps]);

  const orderedSteps = useMemo(() => {
    const filtered =
      selectedFunnelOwner === 'all'
        ? funnelSteps
        : funnelSteps.filter((s) => s.competitorName === selectedFunnelOwner);
    return [...filtered].sort(
      (a, b) => FUNNEL_STAGES.indexOf(a.stage) - FUNNEL_STAGES.indexOf(b.stage)
    );
  }, [funnelSteps, selectedFunnelOwner]);

  if (!activeProduct) {
    return (
      <EmptyState
        title="Sin infoproducto activo"
        description="Selecciona un infoproducto para mapear competidores e ingeniería inversa de embudos."
      />
    );
  }

  const handleSaveCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compForm.name.trim()) return;
    onAddCompetitor({
      id: generateId('comp'),
      productId: activeProduct.id,
      ...compForm,
      priceUsd: Number(compForm.priceUsd) || 0,
      createdAt: new Date().toISOString(),
    });
    setCompForm({
      name: '',
      url: '',
      promise: '',
      priceUsd: 97,
      bonuses: '',
      guarantee: '7 días',
      channels: '',
      strengths: '',
      weaknesses: '',
      evidenceLevel: 'dato_observado',
    });
    setCompModalOpen(false);
  };

  const handleSaveStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepForm.summary.trim()) return;
    const owner = stepForm.competitorName.trim() || activeProduct.name;
    onAddFunnelStep({
      id: generateId('fun'),
      productId: activeProduct.id,
      competitorName: owner,
      stage: stepForm.stage,
      order: FUNNEL_STAGES.indexOf(stepForm.stage) + 1,
      url: stepForm.url.trim(),
      summary: stepForm.summary.trim(),
      persuasionElements: stepForm.persuasionElements.trim(),
      frictionPoints: stepForm.frictionPoints.trim(),
      evidenceLevel: stepForm.evidenceLevel,
      createdAt: new Date().toISOString(),
    });
    setStepForm({
      competitorName: owner,
      stage: 'Anuncio',
      url: '',
      summary: '',
      persuasionElements: '',
      frictionPoints: '',
      evidenceLevel: 'dato_observado',
    });
    setFunnelModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[#E5BE5C]">
            Módulos 5 y 6 • Benchmark & Arquitectura de Conversión
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
            Competencia & Ingeniería Inversa de Embudos — {activeProduct.name}
          </h1>
        </div>

        <div className="inline-flex rounded-xl bg-[#0A101F] border border-slate-800 p-1">
          <button
            type="button"
            onClick={() => setSubTab('competitors')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'competitors'
                ? 'bg-[#D4AF37]/20 text-[#E5BE5C]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Swords className="w-3.5 h-3.5" /> Competidores ({competitors.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('funnels')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'funnels'
                ? 'bg-[#D4AF37]/20 text-[#E5BE5C]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" /> Embudos ({funnelSteps.length})
          </button>
        </div>
      </div>

      {subTab === 'competitors' ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center gap-2">
            <p className="text-xs text-slate-400">
              Compara ofertas rivales frente a tu infoproducto activo ({formatCurrency(activeProduct.priceUsd)}).
            </p>
            <button type="button" onClick={() => setCompModalOpen(true)} className="btn-gold text-xs">
              <Plus className="w-4 h-4" /> Nuevo Competidor
            </button>
          </div>

          {competitors.length > 0 ? (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#070C18] text-slate-400 uppercase font-mono text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Competidor</th>
                      <th className="px-4 py-3">Promesa</th>
                      <th className="px-4 py-3 text-right">Precio</th>
                      <th className="px-4 py-3">Bonos & Garantía</th>
                      <th className="px-4 py-3">Canales</th>
                      <th className="px-4 py-3">Evidencia</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {competitors.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-800/25 align-top">
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-100">{c.name}</div>
                          {c.weaknesses && (
                            <div className="text-[11px] text-amber-300/90 mt-1">
                              Brecha: {c.weaknesses}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300 max-w-xs">{c.promise}</td>
                        <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#E5BE5C]">
                          {formatCurrency(c.priceUsd)}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300 max-w-xs">
                          <div>{c.bonuses || '—'}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Garantía: {c.guarantee || '—'}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-300 max-w-[180px]">{c.channels}</td>
                        <td className="px-4 py-3.5">
                          <EvidenceBadge level={c.evidenceLevel} />
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            {c.url && (
                              <a
                                href={c.url}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 text-slate-400 hover:text-slate-100"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => onDeleteCompetitor(c.id)}
                              className="p-1.5 text-slate-400 hover:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Sin competidores registrados"
              description="Registra al menos 2 ofertas competidoras para identificar brechas de promesa, precio, bonos y garantía."
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Funnel stages bar */}
          <div className="card-surface p-3.5 overflow-x-auto">
            <div className="flex items-center gap-1.5 min-w-max text-[11px] font-mono text-slate-300">
              {FUNNEL_STAGES.map((stage, idx) => (
                <React.Fragment key={stage}>
                  <span className="px-2.5 py-1 rounded-md bg-[#050811] border border-slate-800">
                    {idx + 1}. {stage}
                  </span>
                  {idx < FUNNEL_STAGES.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Filtrar embudo:</span>
              <select
                className="input-dark w-56 text-xs"
                value={selectedFunnelOwner}
                onChange={(e) => setSelectedFunnelOwner(e.target.value)}
              >
                <option value="all">Todos los embudos</option>
                {funnelOwners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" onClick={() => setFunnelModalOpen(true)} className="btn-gold text-xs">
              <Plus className="w-4 h-4" /> Agregar Paso del Embudo
            </button>
          </div>

          {orderedSteps.length > 0 ? (
            <div className="space-y-3">
              {orderedSteps.map((step) => (
                <div key={step.id} className="card-surface p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#E5BE5C]">
                        {step.stage}
                      </span>
                      <span className="text-xs font-semibold text-slate-200">
                        {step.competitorName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <EvidenceBadge level={step.evidenceLevel} />
                      {step.url && (
                        <a
                          href={step.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 text-slate-400 hover:text-slate-100"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteFunnelStep(step.id)}
                        className="p-1 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed">{step.summary}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-800/40">
                      <div className="flex items-center gap-1.5 text-emerald-300 font-semibold mb-1">
                        <Sparkles className="w-3.5 h-3.5" /> Elementos de Persuasión
                      </div>
                      <p className="text-emerald-100/90">{step.persuasionElements || '—'}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-800/40">
                      <div className="flex items-center gap-1.5 text-amber-300 font-semibold mb-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Puntos de Fricción
                      </div>
                      <p className="text-amber-100/90">{step.frictionPoints || '—'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Sin pasos de embudo mapeados"
              description="Documenta manualmente cada etapa desde el Anuncio hasta el Checkout, Upsells y seguimiento por WhatsApp."
            />
          )}
        </div>
      )}

      {/* Modal Competidor */}
      <Modal
        open={compModalOpen}
        onClose={() => setCompModalOpen(false)}
        title="Registrar Competidor"
      >
        <form onSubmit={handleSaveCompetitor} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Nombre *</label>
              <input
                type="text"
                required
                className="input-dark"
                value={compForm.name}
                onChange={(e) => setCompForm({ ...compForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Precio (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-dark font-mono"
                value={compForm.priceUsd}
                onChange={(e) =>
                  setCompForm({ ...compForm, priceUsd: parseFloat(e.target.value) || 0 })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">Promesa</label>
              <textarea
                rows={2}
                className="input-dark"
                value={compForm.promise}
                onChange={(e) => setCompForm({ ...compForm, promise: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Bonos</label>
              <input
                type="text"
                className="input-dark"
                value={compForm.bonuses}
                onChange={(e) => setCompForm({ ...compForm, bonuses: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Garantía</label>
              <input
                type="text"
                className="input-dark"
                value={compForm.guarantee}
                onChange={(e) => setCompForm({ ...compForm, guarantee: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Canales</label>
              <input
                type="text"
                className="input-dark"
                placeholder="Ej. Meta Ads → Webinar → Checkout"
                value={compForm.channels}
                onChange={(e) => setCompForm({ ...compForm, channels: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">URL</label>
              <input
                type="url"
                className="input-dark"
                placeholder="https://..."
                value={compForm.url}
                onChange={(e) => setCompForm({ ...compForm, url: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Fortalezas</label>
              <textarea
                rows={2}
                className="input-dark"
                value={compForm.strengths}
                onChange={(e) => setCompForm({ ...compForm, strengths: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Debilidades / Brechas
              </label>
              <textarea
                rows={2}
                className="input-dark"
                value={compForm.weaknesses}
                onChange={(e) => setCompForm({ ...compForm, weaknesses: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <EvidenceSelect
                value={compForm.evidenceLevel}
                onChange={(level) => setCompForm({ ...compForm, evidenceLevel: level })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setCompModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-gold">
              Guardar Competidor
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Paso de Embudo */}
      <Modal
        open={funnelModalOpen}
        onClose={() => setFunnelModalOpen(false)}
        title="Mapear Paso del Embudo"
      >
        <form onSubmit={handleSaveStep} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Competidor o Producto
              </label>
              <input
                type="text"
                className="input-dark"
                placeholder={activeProduct.name}
                value={stepForm.competitorName}
                onChange={(e) => setStepForm({ ...stepForm, competitorName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Etapa del Embudo</label>
              <select
                className="input-dark"
                value={stepForm.stage}
                onChange={(e) => setStepForm({ ...stepForm, stage: e.target.value as FunnelStage })}
              >
                {FUNNEL_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">URL (opcional)</label>
              <input
                type="url"
                className="input-dark"
                placeholder="https://..."
                value={stepForm.url}
                onChange={(e) => setStepForm({ ...stepForm, url: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Qué ocurre en este paso *
              </label>
              <textarea
                rows={2}
                required
                className="input-dark"
                value={stepForm.summary}
                onChange={(e) => setStepForm({ ...stepForm, summary: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-emerald-400 mb-1">
                Elementos de Persuasión
              </label>
              <textarea
                rows={2}
                className="input-dark"
                value={stepForm.persuasionElements}
                onChange={(e) => setStepForm({ ...stepForm, persuasionElements: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-amber-400 mb-1">
                Puntos de Fricción
              </label>
              <textarea
                rows={2}
                className="input-dark"
                value={stepForm.frictionPoints}
                onChange={(e) => setStepForm({ ...stepForm, frictionPoints: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <EvidenceSelect
                value={stepForm.evidenceLevel}
                onChange={(level) => setStepForm({ ...stepForm, evidenceLevel: level })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setFunnelModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-gold">
              Guardar Paso
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
