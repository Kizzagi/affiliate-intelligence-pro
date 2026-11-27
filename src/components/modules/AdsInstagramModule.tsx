import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  ExternalLink,
  Columns2,
  Upload,
  Instagram,
  Megaphone,
  CheckSquare,
  Square,
} from 'lucide-react';
import {
  AdFormat,
  AdPlatform,
  AdRecord,
  EvidenceLevel,
  Infoproduct,
  InstagramCategory,
  InstagramInsight,
} from '../../types';
import { generateId, parseSimpleCsv } from '../../utils/calculations';
import {
  EmptyState,
  EvidenceBadge,
  EvidenceSelect,
  MethodologicalNotice,
  Modal,
} from '../ui/SharedUI';

interface AdsInstagramModuleProps {
  activeProduct: Infoproduct | null;
  ads: AdRecord[];
  instagramInsights: InstagramInsight[];
  onAddAd: (ad: AdRecord) => void;
  onDeleteAd: (id: string) => void;
  onAddInstagramInsights: (items: InstagramInsight[]) => void;
  onDeleteInstagramInsight: (id: string) => void;
}

const PLATFORMS: AdPlatform[] = [
  'Meta Ads Library',
  'Instagram Reels/Carrusel',
  'TikTok',
  'YouTube',
  'Google Ads Transparency',
];

const FORMATS: AdFormat[] = [
  'Video UGC',
  'Reel / Short',
  'Carrusel',
  'Imagen Estática',
  'VSL',
  'Texto / Search',
];

const IG_CATEGORY_LABELS: Record<InstagramCategory, string> = {
  tema_recurrente: 'Tema Recurrente',
  pregunta_frecuente: 'Pregunta Frecuente',
  formato_viral: 'Formato Viral Observado',
  hallazgo_viralfindr: 'Hallazgo ViralFindr',
};

export const AdsInstagramModule: React.FC<AdsInstagramModuleProps> = ({
  activeProduct,
  ads,
  instagramInsights,
  onAddAd,
  onDeleteAd,
  onAddInstagramInsights,
  onDeleteInstagramInsight,
}) => {
  const [subTab, setSubTab] = useState<'ads' | 'instagram'>('ads');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Modal nuevo anuncio
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [adForm, setAdForm] = useState({
    platform: 'Meta Ads Library' as AdPlatform,
    advertiser: '',
    url: '',
    hook: '',
    promise: '',
    pain: '',
    desire: '',
    angle: '',
    format: 'Video UGC' as AdFormat,
    cta: '',
    evidenceLevel: 'dato_observado' as EvidenceLevel,
    notes: '',
    observedDate: new Date().toISOString().slice(0, 10),
  });

  // Modal nuevo hallazgo IG / CSV
  const [igModalOpen, setIgModalOpen] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const csvFileRef = useRef<HTMLInputElement>(null);

  const [igForm, setIgForm] = useState({
    source: 'Manual' as InstagramInsight['source'],
    category: 'tema_recurrente' as InstagramCategory,
    title: '',
    content: '',
    accountHandle: '',
    postUrl: '',
    engagementNote: '',
    evidenceLevel: 'dato_observado' as EvidenceLevel,
  });

  const filteredAds = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return ads.filter((a) => {
      if (platformFilter !== 'all' && a.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        a.advertiser.toLowerCase().includes(q) ||
        a.hook.toLowerCase().includes(q) ||
        a.angle.toLowerCase().includes(q) ||
        a.promise.toLowerCase().includes(q) ||
        a.pain.toLowerCase().includes(q)
      );
    });
  }, [ads, platformFilter, searchTerm]);

  const comparedAds = useMemo(
    () => ads.filter((a) => compareIds.includes(a.id)),
    [ads, compareIds]
  );

  if (!activeProduct) {
    return (
      <EmptyState
        title="Sin infoproducto activo"
        description="Selecciona o crea un infoproducto para registrar anuncios e inteligencia de Instagram."
      />
    );
  }

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleSaveAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adForm.advertiser.trim() || !adForm.hook.trim()) return;
    onAddAd({
      id: generateId('ad'),
      productId: activeProduct.id,
      ...adForm,
      createdAt: new Date().toISOString(),
    });
    setAdForm({
      platform: 'Meta Ads Library',
      advertiser: '',
      url: '',
      hook: '',
      promise: '',
      pain: '',
      desire: '',
      angle: '',
      format: 'Video UGC',
      cta: '',
      evidenceLevel: 'dato_observado',
      notes: '',
      observedDate: new Date().toISOString().slice(0, 10),
    });
    setAdModalOpen(false);
  };

  const handleSaveIg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!igForm.title.trim()) return;
    onAddInstagramInsights([
      {
        id: generateId('ig'),
        productId: activeProduct.id,
        ...igForm,
        createdAt: new Date().toISOString(),
      },
    ]);
    setIgForm({
      source: 'Manual',
      category: 'tema_recurrente',
      title: '',
      content: '',
      accountHandle: '',
      postUrl: '',
      engagementNote: '',
      evidenceLevel: 'dato_observado',
    });
    setIgModalOpen(false);
  };

  const handleImportCsvText = () => {
    setCsvFeedback(null);
    const rows = parseSimpleCsv(csvText);
    if (rows.length === 0) {
      setCsvFeedback(
        'No se detectaron filas válidas. Asegúrate de incluir encabezados (ej. titulo,contenido,cuenta,url,notas) y al menos una fila.'
      );
      return;
    }

    const created: InstagramInsight[] = rows.map((row) => ({
      id: generateId('ig'),
      productId: activeProduct.id,
      source: 'ViralFindr CSV',
      category: 'hallazgo_viralfindr',
      title: row.titulo || row.title || row.hook || 'Hallazgo importado CSV',
      content: row.contenido || row.content || row.caption || row.descripcion || '',
      accountHandle: row.cuenta || row.account || row.handle || row.username || '',
      postUrl: row.url || row.link || '',
      engagementNote: row.notas || row.engagement || row.views || 'Importado vía CSV manual',
      evidenceLevel: 'dato_observado',
      createdAt: new Date().toISOString(),
    }));

    onAddInstagramInsights(created);
    setCsvText('');
    setCsvModalOpen(false);
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[#E5BE5C]">
            Módulos 2 y 3 • Espionaje Estructurado
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
            Inteligencia Publicitaria & Instagram — {activeProduct.name}
          </h1>
        </div>

        <div className="inline-flex rounded-xl bg-[#0A101F] border border-slate-800 p-1">
          <button
            type="button"
            onClick={() => setSubTab('ads')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'ads'
                ? 'bg-[#D4AF37]/20 text-[#E5BE5C]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" /> Anuncios ({ads.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('instagram')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'instagram'
                ? 'bg-[#D4AF37]/20 text-[#E5BE5C]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Instagram className="w-3.5 h-3.5" /> Inteligencia IG ({instagramInsights.length})
          </button>
        </div>
      </div>

      <MethodologicalNotice title="Aviso Metodológico Obligatorio">
        Que un anuncio esté activo en Meta Ads Library, lleve semanas corriendo o tenga muchas
        interacciones en Instagram/TikTok <strong>NO demuestra ventas ni rentabilidad</strong>. Úsalo
        como señal observable de hipótesis creativas y ángulos del mercado, nunca como garantía de
        éxito comercial. No se realiza scraping automático: registra hallazgos manualmente o importa
        CSV propios (ej. exportados desde ViralFindr).
      </MethodologicalNotice>

      {subTab === 'ads' ? (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  className="input-dark pl-9"
                  placeholder="Buscar por anunciante, hook, ángulo o dolor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="input-dark sm:w-56"
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
              >
                <option value="all">Todas las plataformas</option>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={compareIds.length < 2}
                onClick={() => setCompareModalOpen(true)}
                className="btn-secondary text-xs"
              >
                <Columns2 className="w-3.5 h-3.5 text-[#E5BE5C]" /> Comparar ({compareIds.length}/3)
              </button>
              <button type="button" onClick={() => setAdModalOpen(true)} className="btn-gold text-xs">
                <Plus className="w-4 h-4" /> Registrar Anuncio
              </button>
            </div>
          </div>

          {/* Lista de anuncios */}
          {filteredAds.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredAds.map((ad) => {
                const isCompared = compareIds.includes(ad.id);
                return (
                  <div key={ad.id} className="card-surface p-4 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-slate-100">
                              {ad.advertiser}
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                              {ad.platform}
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800/70 text-slate-400">
                              {ad.format}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Observado: {ad.observedDate}
                          </div>
                        </div>
                        <EvidenceBadge level={ad.evidenceLevel} />
                      </div>

                      <div className="p-2.5 rounded-lg bg-[#050811] border border-slate-800">
                        <div className="text-[10px] uppercase tracking-wider text-[#E5BE5C] font-semibold">
                          Hook / Gancho
                        </div>
                        <p className="text-xs text-slate-100 mt-0.5 font-medium">{ad.hook}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-slate-500">Promesa: </span>
                          <span className="text-slate-300">{ad.promise || '—'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Ángulo: </span>
                          <span className="text-slate-300">{ad.angle || '—'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Dolor: </span>
                          <span className="text-slate-300">{ad.pain || '—'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Deseo: </span>
                          <span className="text-slate-300">{ad.desire || '—'}</span>
                        </div>
                      </div>

                      {ad.cta && (
                        <div className="text-xs">
                          <span className="text-slate-500">CTA: </span>
                          <span className="text-sky-300 font-medium">{ad.cta}</span>
                        </div>
                      )}

                      {ad.notes && (
                        <p className="text-xs text-slate-400 italic border-l-2 border-slate-700 pl-2.5">
                          {ad.notes}
                        </p>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(ad.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          isCompared ? 'text-[#E5BE5C]' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {isCompared ? (
                          <CheckSquare className="w-3.5 h-3.5" />
                        ) : (
                          <Square className="w-3.5 h-3.5" />
                        )}
                        {isCompared ? 'Seleccionado para comparar' : 'Comparar lado a lado'}
                      </button>

                      <div className="flex items-center gap-1.5">
                        {ad.url && (
                          <a
                            href={ad.url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                            title="Abrir enlace original"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteAd(ad.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40"
                          title="Eliminar anuncio"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="Sin anuncios que coincidan"
              description="Registra manualmente anuncios de Meta Ads Library, TikTok, YouTube o Google Ads Transparency para analizarlos y compararlos."
              action={
                <button type="button" onClick={() => setAdModalOpen(true)} className="btn-gold text-xs">
                  <Plus className="w-4 h-4" /> Registrar primer anuncio
                </button>
              }
            />
          )}
        </div>
      ) : (
        /* Subtab Inteligencia de Instagram & ViralFindr */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-400">
              Registra temas recurrentes, preguntas frecuentes del público y hallazgos exportados
              manualmente en CSV desde herramientas como ViralFindr.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCsvModalOpen(true)}
                className="btn-secondary text-xs"
              >
                <Upload className="w-3.5 h-3.5 text-[#E5BE5C]" /> Importar CSV (ViralFindr / Manual)
              </button>
              <button type="button" onClick={() => setIgModalOpen(true)} className="btn-gold text-xs">
                <Plus className="w-4 h-4" /> Nuevo Hallazgo IG
              </button>
            </div>
          </div>

          {instagramInsights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {instagramInsights.map((item) => (
                <div key={item.id} className="card-surface p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#E5BE5C]">
                        {IG_CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {item.source}
                      </span>
                    </div>
                    <EvidenceBadge level={item.evidenceLevel} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.content}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                    <span>
                      {item.accountHandle && <span className="text-sky-300 mr-2">{item.accountHandle}</span>}
                      {item.engagementNote}
                    </span>
                    <div className="flex items-center gap-1">
                      {item.postUrl && (
                        <a
                          href={item.postUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 text-slate-400 hover:text-slate-100"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteInstagramInsight(item.id)}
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
              title="Sin hallazgos de Instagram"
              description="Agrega temas recurrentes, preguntas frecuentes de comentarios o importa un CSV manual de ViralFindr."
            />
          )}
        </div>
      )}

      {/* Modal Registrar Anuncio */}
      <Modal
        open={adModalOpen}
        onClose={() => setAdModalOpen(false)}
        title="Registrar Anuncio Observado"
        subtitle="Documenta cada elemento creativo separando hechos observables de interpretaciones."
      >
        <form onSubmit={handleSaveAd} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Plataforma</label>
              <select
                className="input-dark"
                value={adForm.platform}
                onChange={(e) => setAdForm({ ...adForm, platform: e.target.value as AdPlatform })}
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Formato</label>
              <select
                className="input-dark"
                value={adForm.format}
                onChange={(e) => setAdForm({ ...adForm, format: e.target.value as AdFormat })}
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Anunciante *</label>
              <input
                type="text"
                required
                className="input-dark"
                placeholder="Nombre de página o cuenta"
                value={adForm.advertiser}
                onChange={(e) => setAdForm({ ...adForm, advertiser: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">URL del Anuncio</label>
              <input
                type="url"
                className="input-dark"
                placeholder="https://www.facebook.com/ads/library/..."
                value={adForm.url}
                onChange={(e) => setAdForm({ ...adForm, url: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Hook / Gancho Inicial *
              </label>
              <textarea
                rows={2}
                required
                className="input-dark"
                placeholder="Primera frase visual o hablada que detiene el scroll..."
                value={adForm.hook}
                onChange={(e) => setAdForm({ ...adForm, hook: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Promesa</label>
              <input
                type="text"
                className="input-dark"
                value={adForm.promise}
                onChange={(e) => setAdForm({ ...adForm, promise: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Ángulo Creativo</label>
              <input
                type="text"
                className="input-dark"
                value={adForm.angle}
                onChange={(e) => setAdForm({ ...adForm, angle: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Dolor Atacado</label>
              <input
                type="text"
                className="input-dark"
                value={adForm.pain}
                onChange={(e) => setAdForm({ ...adForm, pain: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Deseo Activado</label>
              <input
                type="text"
                className="input-dark"
                value={adForm.desire}
                onChange={(e) => setAdForm({ ...adForm, desire: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">CTA</label>
              <input
                type="text"
                className="input-dark"
                value={adForm.cta}
                onChange={(e) => setAdForm({ ...adForm, cta: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Fecha Observada</label>
              <input
                type="date"
                className="input-dark"
                value={adForm.observedDate}
                onChange={(e) => setAdForm({ ...adForm, observedDate: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <EvidenceSelect
                value={adForm.evidenceLevel}
                onChange={(level) => setAdForm({ ...adForm, evidenceLevel: level })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">Notas</label>
              <textarea
                rows={2}
                className="input-dark"
                placeholder="Contexto, duración observada o hipótesis (sin asumir ventas)..."
                value={adForm.notes}
                onChange={(e) => setAdForm({ ...adForm, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setAdModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-gold">
              Guardar Anuncio
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Comparador Lado a Lado */}
      <Modal
        open={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        title="Comparador Lado a Lado de Anuncios"
        subtitle="Contrasta hooks, dolores, promesas y CTAs de los anuncios seleccionados."
        maxWidthClass="max-w-5xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-4 w-32">Dimensión</th>
                {comparedAds.map((a) => (
                  <th key={a.id} className="py-2.5 px-3 text-slate-100">
                    <div>{a.advertiser}</div>
                    <div className="text-[10px] font-mono text-[#E5BE5C] font-normal">
                      {a.platform} • {a.format}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {(
                [
                  ['Hook', 'hook'],
                  ['Promesa', 'promise'],
                  ['Ángulo', 'angle'],
                  ['Dolor', 'pain'],
                  ['Deseo', 'desire'],
                  ['CTA', 'cta'],
                  ['Notas', 'notes'],
                ] as const
              ).map(([label, field]) => (
                <tr key={field}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-400 align-top">{label}</td>
                  {comparedAds.map((a) => (
                    <td key={a.id} className="py-2.5 px-3 text-slate-200 align-top">
                      {a[field] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-slate-400">Evidencia</td>
                {comparedAds.map((a) => (
                  <td key={a.id} className="py-2.5 px-3">
                    <EvidenceBadge level={a.evidenceLevel} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>

      {/* Modal Nuevo Hallazgo Instagram */}
      <Modal
        open={igModalOpen}
        onClose={() => setIgModalOpen(false)}
        title="Registrar Hallazgo de Instagram"
      >
        <form onSubmit={handleSaveIg} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Categoría</label>
              <select
                className="input-dark"
                value={igForm.category}
                onChange={(e) =>
                  setIgForm({ ...igForm, category: e.target.value as InstagramCategory })
                }
              >
                {Object.entries(IG_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Fuente</label>
              <select
                className="input-dark"
                value={igForm.source}
                onChange={(e) =>
                  setIgForm({ ...igForm, source: e.target.value as InstagramInsight['source'] })
                }
              >
                <option value="Manual">Observación Manual</option>
                <option value="Comentarios IG">Comentarios IG</option>
                <option value="Competidor IG">Cuenta Competidora</option>
                <option value="ViralFindr CSV">ViralFindr</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">Título *</label>
              <input
                type="text"
                required
                className="input-dark"
                placeholder="Ej. Pregunta repetida sobre cómo cobrar sin casos previos"
                value={igForm.title}
                onChange={(e) => setIgForm({ ...igForm, title: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Detalle / Observación
              </label>
              <textarea
                rows={3}
                className="input-dark"
                value={igForm.content}
                onChange={(e) => setIgForm({ ...igForm, content: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Cuenta (@handle)</label>
              <input
                type="text"
                className="input-dark"
                placeholder="@cuenta"
                value={igForm.accountHandle}
                onChange={(e) => setIgForm({ ...igForm, accountHandle: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">URL del Post/Reel</label>
              <input
                type="url"
                className="input-dark"
                placeholder="https://instagram.com/..."
                value={igForm.postUrl}
                onChange={(e) => setIgForm({ ...igForm, postUrl: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Nota de interacción observada
              </label>
              <input
                type="text"
                className="input-dark"
                placeholder="Ej. 38 comentarios preguntando por precio o metodología"
                value={igForm.engagementNote}
                onChange={(e) => setIgForm({ ...igForm, engagementNote: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <EvidenceSelect
                value={igForm.evidenceLevel}
                onChange={(level) => setIgForm({ ...igForm, evidenceLevel: level })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setIgModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-gold">
              Guardar Hallazgo
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Importar CSV ViralFindr / Manual */}
      <Modal
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        title="Importar CSV de ViralFindr o Registro Manual"
        subtitle="Pega el contenido CSV o sube un archivo .csv con encabezados: titulo,contenido,cuenta,url,notas"
      >
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => csvFileRef.current?.click()}
              className="btn-secondary text-xs"
            >
              <Upload className="w-3.5 h-3.5" /> Cargar archivo .csv
            </button>
            <input
              ref={csvFileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={handleCsvFileUpload}
            />
            <button
              type="button"
              onClick={() =>
                setCsvText(
                  'titulo,contenido,cuenta,url,notas\n"Hook sobre errores de presupuesto","Reel educativo mostrando 3 fugas invisibles de dinero","@finanzas_ref","https://instagram.com/","Alto guardado observado"'
                )
              }
              className="text-xs text-[#E5BE5C] hover:underline"
            >
              Cargar ejemplo CSV
            </button>
          </div>

          <textarea
            rows={7}
            className="input-dark font-mono text-xs"
            placeholder="titulo,contenido,cuenta,url,notas&#10;..."
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
          />

          {csvFeedback && <p className="text-xs text-amber-300">{csvFeedback}</p>}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setCsvModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="button" onClick={handleImportCsvText} className="btn-gold">
              Importar Hallazgos
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
