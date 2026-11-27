import React, { useMemo, useState } from 'react';
import { Plus, Trash2, ExternalLink, MessageSquareQuote, Users, ThumbsUp, ThumbsDown } from 'lucide-react';
import {
  AwarenessLevel,
  CustomerSegment,
  EvidenceLevel,
  Infoproduct,
  VocCategory,
  VocEntry,
} from '../../types';
import { generateId } from '../../utils/calculations';
import { EmptyState, EvidenceBadge, EvidenceSelect, Modal } from '../ui/SharedUI';

interface VocAvatarModuleProps {
  activeProduct: Infoproduct | null;
  vocEntries: VocEntry[];
  segments: CustomerSegment[];
  onAddVoc: (entry: VocEntry) => void;
  onDeleteVoc: (id: string) => void;
  onAddSegment: (segment: CustomerSegment) => void;
  onDeleteSegment: (id: string) => void;
}

const VOC_CATEGORIES: Record<VocCategory, { label: string; color: string }> = {
  dolor: { label: 'Dolor', color: 'bg-red-500/15 text-red-300 border-red-500/30' },
  deseo: { label: 'Deseo', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  miedo: { label: 'Miedo', color: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
  objecion: { label: 'Objeción', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  barrera_economica_confianza: {
    label: 'Barrera Económica / Confianza',
    color: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  intentos_anteriores: {
    label: 'Intentos Anteriores',
    color: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
};

const AWARENESS_LEVELS: AwarenessLevel[] = [
  'Inconsciente',
  'Consciente del Problema',
  'Consciente de la Solución',
  'Consciente del Producto',
  'Muy Consciente',
];

export const VocAvatarModule: React.FC<VocAvatarModuleProps> = ({
  activeProduct,
  vocEntries,
  segments,
  onAddVoc,
  onDeleteVoc,
  onAddSegment,
  onDeleteSegment,
}) => {
  const [subTab, setSubTab] = useState<'voc' | 'avatar'>('voc');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [vocModalOpen, setVocModalOpen] = useState(false);
  const [segModalOpen, setSegModalOpen] = useState(false);

  const [vocForm, setVocForm] = useState({
    quote: '',
    source: '',
    sourceUrl: '',
    date: new Date().toISOString().slice(0, 10),
    category: 'dolor' as VocCategory,
    evidenceLevel: 'dato_observado' as EvidenceLevel,
    notes: '',
  });

  const [segForm, setSegForm] = useState({
    name: '',
    awarenessLevel: 'Consciente del Problema' as AwarenessLevel,
    demographics: '',
    mainProblems: '',
    coreDesires: '',
    objections: '',
    connectingMessages: '',
    repellingMessages: '',
    evidenceLevel: 'interpretacion' as EvidenceLevel,
  });

  const filteredVoc = useMemo(
    () =>
      catFilter === 'all' ? vocEntries : vocEntries.filter((v) => v.category === catFilter),
    [vocEntries, catFilter]
  );

  if (!activeProduct) {
    return (
      <EmptyState
        title="Sin infoproducto activo"
        description="Selecciona un infoproducto para documentar citas literales de VoC y segmentos de Cliente Ideal."
      />
    );
  }

  const handleSaveVoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vocForm.quote.trim()) return;
    onAddVoc({
      id: generateId('voc'),
      productId: activeProduct.id,
      ...vocForm,
      createdAt: new Date().toISOString(),
    });
    setVocForm({
      quote: '',
      source: '',
      sourceUrl: '',
      date: new Date().toISOString().slice(0, 10),
      category: 'dolor',
      evidenceLevel: 'dato_observado',
      notes: '',
    });
    setVocModalOpen(false);
  };

  const handleSaveSegment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!segForm.name.trim()) return;
    onAddSegment({
      id: generateId('seg'),
      productId: activeProduct.id,
      ...segForm,
      createdAt: new Date().toISOString(),
    });
    setSegForm({
      name: '',
      awarenessLevel: 'Consciente del Problema',
      demographics: '',
      mainProblems: '',
      coreDesires: '',
      objections: '',
      connectingMessages: '',
      repellingMessages: '',
      evidenceLevel: 'interpretacion',
    });
    setSegModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[#E5BE5C]">
            Módulos 4 y 7 • Psicología del Comprador
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
            Voz del Cliente (VoC) & Cliente Ideal — {activeProduct.name}
          </h1>
        </div>

        <div className="inline-flex rounded-xl bg-[#0A101F] border border-slate-800 p-1">
          <button
            type="button"
            onClick={() => setSubTab('voc')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'voc'
                ? 'bg-[#D4AF37]/20 text-[#E5BE5C]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquareQuote className="w-3.5 h-3.5" /> Citas VoC ({vocEntries.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('avatar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'avatar'
                ? 'bg-[#D4AF37]/20 text-[#E5BE5C]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Segmentos Avatar ({segments.length})
          </button>
        </div>
      </div>

      {subTab === 'voc' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCatFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                  catFilter === 'all'
                    ? 'bg-[#D4AF37]/20 text-[#E5BE5C] border-[#D4AF37]/40'
                    : 'bg-[#0A101F] text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                Todas ({vocEntries.length})
              </button>
              {(Object.keys(VOC_CATEGORIES) as VocCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                    catFilter === cat
                      ? 'bg-[#D4AF37]/20 text-[#E5BE5C] border-[#D4AF37]/40'
                      : 'bg-[#0A101F] text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {VOC_CATEGORIES[cat].label}
                </button>
              ))}
            </div>

            <button type="button" onClick={() => setVocModalOpen(true)} className="btn-gold text-xs">
              <Plus className="w-4 h-4" /> Registrar Cita Literal
            </button>
          </div>

          {filteredVoc.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVoc.map((v) => (
                <div key={v.id} className="card-surface p-4 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${
                          VOC_CATEGORIES[v.category].color
                        }`}
                      >
                        {VOC_CATEGORIES[v.category].label}
                      </span>
                      <EvidenceBadge level={v.evidenceLevel} />
                    </div>
                    <blockquote className="text-sm text-slate-100 leading-relaxed font-medium border-l-2 border-[#D4AF37] pl-3">
                      &ldquo;{v.quote}&rdquo;
                    </blockquote>
                    {v.notes && <p className="text-xs text-slate-400">{v.notes}</p>}
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="truncate pr-2">
                      {v.source} • {v.date}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {v.sourceUrl && (
                        <a
                          href={v.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 text-slate-400 hover:text-slate-100"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteVoc(v.id)}
                        className="p-1 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Sin citas VoC registradas"
              description="Copia frases literales reales de comentarios en YouTube, Reddit, grupos de Facebook, reseñas o encuestas."
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center gap-2">
            <p className="text-xs text-slate-400">
              Construye múltiples segmentos de comprador por nivel de conciencia para alimentar el
              Laboratorio Creativo (Módulo 8).
            </p>
            <button type="button" onClick={() => setSegModalOpen(true)} className="btn-gold text-xs">
              <Plus className="w-4 h-4" /> Nuevo Segmento
            </button>
          </div>

          {segments.length > 0 ? (
            <div className="space-y-4">
              {segments.map((seg) => (
                <div key={seg.id} className="card-surface p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-semibold text-slate-100">{seg.name}</h3>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#E5BE5C]">
                          {seg.awarenessLevel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{seg.demographics}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <EvidenceBadge level={seg.evidenceLevel} />
                      <button
                        type="button"
                        onClick={() => onDeleteSegment(seg.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#050811] border border-slate-800/80">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase mb-1">
                        Problemas Principales
                      </div>
                      <p className="text-slate-200 leading-relaxed">{seg.mainProblems}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#050811] border border-slate-800/80">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase mb-1">
                        Deseos Centrales
                      </div>
                      <p className="text-slate-200 leading-relaxed">{seg.coreDesires}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#050811] border border-slate-800/80">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase mb-1">
                        Objeciones Clave
                      </div>
                      <p className="text-slate-200 leading-relaxed">{seg.objections}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-800/40">
                      <div className="flex items-center gap-1.5 text-emerald-300 font-semibold mb-1">
                        <ThumbsUp className="w-3.5 h-3.5" /> Mensajes que Conectan
                      </div>
                      <p className="text-emerald-100/90 leading-relaxed">{seg.connectingMessages}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-red-950/20 border border-red-800/40">
                      <div className="flex items-center gap-1.5 text-red-300 font-semibold mb-1">
                        <ThumbsDown className="w-3.5 h-3.5" /> Mensajes que Generan Rechazo
                      </div>
                      <p className="text-red-100/90 leading-relaxed">{seg.repellingMessages}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Sin segmentos de Cliente Ideal"
              description="Define al menos un perfil de comprador para que el Laboratorio Creativo construya ángulos y guiones con contexto real."
            />
          )}
        </div>
      )}

      {/* Modal VoC */}
      <Modal
        open={vocModalOpen}
        onClose={() => setVocModalOpen(false)}
        title="Registrar Cita Literal (Voz del Cliente)"
      >
        <form onSubmit={handleSaveVoc} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Cita literal exacta *
            </label>
            <textarea
              rows={3}
              required
              className="input-dark"
              placeholder="Escribe o pega la frase exacta usada por el cliente..."
              value={vocForm.quote}
              onChange={(e) => setVocForm({ ...vocForm, quote: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Categoría</label>
              <select
                className="input-dark"
                value={vocForm.category}
                onChange={(e) => setVocForm({ ...vocForm, category: e.target.value as VocCategory })}
              >
                {(Object.keys(VOC_CATEGORIES) as VocCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {VOC_CATEGORIES[cat].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Fecha</label>
              <input
                type="date"
                className="input-dark"
                value={vocForm.date}
                onChange={(e) => setVocForm({ ...vocForm, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Fuente</label>
              <input
                type="text"
                className="input-dark"
                placeholder="Ej. YouTube, Reddit, Grupo FB, Comentario IG..."
                value={vocForm.source}
                onChange={(e) => setVocForm({ ...vocForm, source: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Enlace (opcional)</label>
              <input
                type="url"
                className="input-dark"
                placeholder="https://..."
                value={vocForm.sourceUrl}
                onChange={(e) => setVocForm({ ...vocForm, sourceUrl: e.target.value })}
              />
            </div>
          </div>
          <EvidenceSelect
            value={vocForm.evidenceLevel}
            onChange={(level) => setVocForm({ ...vocForm, evidenceLevel: level })}
          />
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Interpretación / Uso sugerido
            </label>
            <textarea
              rows={2}
              className="input-dark"
              value={vocForm.notes}
              onChange={(e) => setVocForm({ ...vocForm, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setVocModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-gold">
              Guardar Cita VoC
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Segmento Cliente Ideal */}
      <Modal
        open={segModalOpen}
        onClose={() => setSegModalOpen(false)}
        title="Crear Segmento de Cliente Ideal"
      >
        <form onSubmit={handleSaveSegment} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Nombre del Segmento *
              </label>
              <input
                type="text"
                required
                className="input-dark"
                placeholder="Ej. Emprendedor saturado sin tiempo"
                value={segForm.name}
                onChange={(e) => setSegForm({ ...segForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Nivel de Conciencia
              </label>
              <select
                className="input-dark"
                value={segForm.awarenessLevel}
                onChange={(e) =>
                  setSegForm({ ...segForm, awarenessLevel: e.target.value as AwarenessLevel })
                }
              >
                {AWARENESS_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Contexto / Demografía
              </label>
              <input
                type="text"
                className="input-dark"
                value={segForm.demographics}
                onChange={(e) => setSegForm({ ...segForm, demographics: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Problemas Principales
              </label>
              <textarea
                rows={2}
                className="input-dark"
                value={segForm.mainProblems}
                onChange={(e) => setSegForm({ ...segForm, mainProblems: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Deseos Centrales
              </label>
              <textarea
                rows={2}
                className="input-dark"
                value={segForm.coreDesires}
                onChange={(e) => setSegForm({ ...segForm, coreDesires: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">Objeciones</label>
              <textarea
                rows={2}
                className="input-dark"
                value={segForm.objections}
                onChange={(e) => setSegForm({ ...segForm, objections: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-emerald-400 mb-1">
                Mensajes que Conectan
              </label>
              <textarea
                rows={2}
                className="input-dark"
                value={segForm.connectingMessages}
                onChange={(e) => setSegForm({ ...segForm, connectingMessages: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-red-400 mb-1">
                Mensajes que Generan Rechazo
              </label>
              <textarea
                rows={2}
                className="input-dark"
                value={segForm.repellingMessages}
                onChange={(e) => setSegForm({ ...segForm, repellingMessages: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <EvidenceSelect
                value={segForm.evidenceLevel}
                onChange={(level) => setSegForm({ ...segForm, evidenceLevel: level })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setSegModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-gold">
              Guardar Segmento
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
