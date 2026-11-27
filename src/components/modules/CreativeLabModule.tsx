import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Save,
  Trash2,
  Cpu,
  SlidersHorizontal,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  AppSettings,
  Competitor,
  CreativeAsset,
  CreativeAssetType,
  CustomerSegment,
  Infoproduct,
  VocEntry,
} from '../../types';
import {
  buildCreativeAssetRecord,
  GeneratedDraft,
  generateStructuredCreative,
  generateWithAiApi,
} from '../../services/creativeEngineService';
import { EmptyState, EvidenceBadge, MethodologicalNotice } from '../ui/SharedUI';

interface CreativeLabModuleProps {
  activeProduct: Infoproduct | null;
  segments: CustomerSegment[];
  vocEntries: VocEntry[];
  competitors: Competitor[];
  creativeAssets: CreativeAsset[];
  settings: AppSettings;
  onSaveAsset: (asset: CreativeAsset) => void;
  onDeleteAsset: (id: string) => void;
  onGoToSettings: () => void;
}

const ASSET_TYPES: CreativeAssetType[] = [
  'Ángulo',
  'Hook',
  'Guión Reel / UGC',
  'Carrusel',
  'Copy Anuncio',
  'Secuencia WhatsApp',
];

export const CreativeLabModule: React.FC<CreativeLabModuleProps> = ({
  activeProduct,
  segments,
  vocEntries,
  competitors,
  creativeAssets,
  settings,
  onSaveAsset,
  onDeleteAsset,
  onGoToSettings,
}) => {
  const [assetType, setAssetType] = useState<CreativeAssetType>('Guión Reel / UGC');
  const [segmentId, setSegmentId] = useState<string>('');
  const [customAngleNote, setCustomAngleNote] = useState('');
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!activeProduct) {
    return (
      <EmptyState
        title="Sin infoproducto activo"
        description="Selecciona un infoproducto para generar ángulos, hooks, guiones y secuencias con contexto real."
      />
    );
  }

  const hasApiConfigured = settings.aiProvider !== 'none' && settings.aiApiKey.trim().length > 0;
  const selectedSegment = segments.find((s) => s.id === segmentId) ?? segments[0];

  const handleGenerate = async (mode: 'structured' | 'api') => {
    setErrorMsg(null);
    const ctx = {
      product: activeProduct,
      assetType,
      segment: selectedSegment,
      vocEntries,
      competitors,
      customAngleNote,
    };

    if (mode === 'structured') {
      const result = generateStructuredCreative(ctx);
      setDraft(result);
      return;
    }

    setLoading(true);
    try {
      const result = await generateWithAiApi(ctx, settings);
      setDraft(result);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al conectar con la API de IA configurada.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    if (!draft) return;
    const record = buildCreativeAssetRecord(activeProduct.id, assetType, draft);
    onSaveAsset(record);
    setDraft(null);
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[#E5BE5C]">
            Módulo 8 • Producción Estratégica Basada en Evidencia
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
            Laboratorio de Estrategia y Creatividad — {activeProduct.name}
          </h1>
        </div>

        <button type="button" onClick={onGoToSettings} className="btn-secondary text-xs">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#E5BE5C]" />
          {hasApiConfigured
            ? `API IA Activa (${settings.aiProvider.toUpperCase()})`
            : 'Configurar API IA (Opcional)'}
        </button>
      </div>

      <MethodologicalNotice title="Rigor Creativo">
        Toda pieza generada aquí nace como <strong>[Hipótesis a Validar]</strong> respaldada por una{' '}
        <strong>Justificación Estratégica de 7 puntos</strong> construida a partir de tus datos
        reales ({vocEntries.length} citas VoC, {segments.length} segmentos de cliente ideal y{' '}
        {competitors.length} competidores). Sin clave API, el sistema utiliza un motor determinístico
        de plantillas estratégicas sin simular conexiones falsas.
      </MethodologicalNotice>

      {/* Generador */}
      <div className="card-surface p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Tipo de Pieza a Generar
            </label>
            <select
              className="input-dark"
              value={assetType}
              onChange={(e) => setAssetType(e.target.value as CreativeAssetType)}
            >
              {ASSET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Segmento de Cliente Ideal
            </label>
            <select
              className="input-dark"
              value={segmentId || selectedSegment?.id || ''}
              onChange={(e) => setSegmentId(e.target.value)}
            >
              {segments.length === 0 && <option value="">Sin segmentos registrados (usar nicho)</option>}
              {segments.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.awarenessLevel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Enfoque / Ángulo Específico (opcional)
            </label>
            <input
              type="text"
              className="input-dark"
              placeholder="Ej. Atacar objeción de falta de tiempo..."
              value={customAngleNote}
              onChange={(e) => setCustomAngleNote(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleGenerate('structured')}
            className="btn-gold text-xs sm:text-sm"
          >
            <Cpu className="w-4 h-4" /> Generar con Motor Estructurado (Sin API)
          </button>

          {hasApiConfigured && (
            <button
              type="button"
              disabled={loading}
              onClick={() => handleGenerate('api')}
              className="btn-secondary text-xs sm:text-sm border-[#D4AF37]/40 text-[#E5BE5C]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              Generar con IA ({settings.aiProvider.toUpperCase()})
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-950/40 border border-red-800/60 text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Borrador Recién Generado */}
      {draft && (
        <div className="card-elevated p-5 space-y-4 border-[#D4AF37]/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#E5BE5C]">
                {assetType}
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {draft.generatedBy === 'ia_api' ? 'Generado por IA API' : 'Motor Estructurado Local'}
              </span>
              <EvidenceBadge level="hipotesis" />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText('draft', draft.content)}
                className="btn-secondary text-xs"
              >
                {copiedId === 'draft' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copiar
              </button>
              <button type="button" onClick={handleSaveDraft} className="btn-gold text-xs">
                <Save className="w-3.5 h-3.5" /> Guardar en Biblioteca
              </button>
            </div>
          </div>

          <input
            type="text"
            className="input-dark font-semibold"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />

          <textarea
            rows={9}
            className="input-dark font-mono text-xs leading-relaxed"
            value={draft.content}
            onChange={(e) => setDraft({ ...draft, content: e.target.value })}
          />

          <div className="p-4 rounded-xl bg-[#050811] border border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-[#E5BE5C] uppercase tracking-wider">
              Justificación Estratégica de 7 Puntos
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              <div><span className="text-slate-500">1. Comprador: </span><span className="text-slate-200">{draft.justification.buyer}</span></div>
              <div><span className="text-slate-500">2. Problema: </span><span className="text-slate-200">{draft.justification.problem}</span></div>
              <div><span className="text-slate-500">3. Deseo: </span><span className="text-slate-200">{draft.justification.desire}</span></div>
              <div><span className="text-slate-500">4. Ángulo: </span><span className="text-slate-200">{draft.justification.angle}</span></div>
              <div><span className="text-slate-500">5. Promesa: </span><span className="text-slate-200">{draft.justification.promise}</span></div>
              <div><span className="text-slate-500">6. Razón de conexión: </span><span className="text-slate-200">{draft.justification.connectionReason}</span></div>
              <div className="md:col-span-2">
                <span className="text-amber-400 font-medium">7. Hipótesis a validar: </span>
                <span className="text-amber-100/90">{draft.justification.hypothesisToValidate}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Biblioteca Guardada */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-100">
          Biblioteca Creativa del Producto ({creativeAssets.length})
        </h2>

        {creativeAssets.length > 0 ? (
          <div className="space-y-4">
            {creativeAssets.map((asset) => (
              <div key={asset.id} className="card-surface p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#E5BE5C]">
                      {asset.type}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-100">{asset.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <EvidenceBadge level={asset.evidenceLevel} />
                    <button
                      type="button"
                      onClick={() => copyText(asset.id, asset.content)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                      title="Copiar pieza"
                    >
                      {copiedId === asset.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAsset(asset.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40"
                      title="Eliminar pieza"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <pre className="whitespace-pre-wrap font-mono text-xs text-slate-200 bg-[#050811] border border-slate-800/80 rounded-lg p-3.5 leading-relaxed">
                  {asset.content}
                </pre>

                <details className="group">
                  <summary className="cursor-pointer text-xs font-medium text-[#E5BE5C] select-none">
                    Ver Justificación Estratégica de 7 puntos
                  </summary>
                  <div className="mt-2.5 p-3.5 rounded-lg bg-[#050811] border border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    <div><span className="text-slate-500">1. Comprador: </span><span className="text-slate-300">{asset.justification.buyer}</span></div>
                    <div><span className="text-slate-500">2. Problema: </span><span className="text-slate-300">{asset.justification.problem}</span></div>
                    <div><span className="text-slate-500">3. Deseo: </span><span className="text-slate-300">{asset.justification.desire}</span></div>
                    <div><span className="text-slate-500">4. Ángulo: </span><span className="text-slate-300">{asset.justification.angle}</span></div>
                    <div><span className="text-slate-500">5. Promesa: </span><span className="text-slate-300">{asset.justification.promise}</span></div>
                    <div><span className="text-slate-500">6. Razón de conexión: </span><span className="text-slate-300">{asset.justification.connectionReason}</span></div>
                    <div className="md:col-span-2">
                      <span className="text-amber-400">7. Hipótesis a validar: </span>
                      <span className="text-amber-100/90">{asset.justification.hypothesisToValidate}</span>
                    </div>
                  </div>
                </details>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Biblioteca creativa vacía"
            description="Genera ángulos, hooks, guiones UGC, carruseles o secuencias de WhatsApp arriba y guárdalos aquí."
          />
        )}
      </div>
    </div>
  );
};
