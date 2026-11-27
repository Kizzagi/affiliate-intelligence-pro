import React, { useMemo, useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  Radar as RadarIcon,
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Eraser,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  AppSettings,
  DatabaseState,
  EvidenceLevel,
  Infoproduct,
  ProductStatus,
} from '../../types';
import {
  calculateCampaignMetrics,
  evaluateRadar,
  formatCurrency,
  generateId,
} from '../../utils/calculations';
import { EvidenceBadge, KpiCard, Modal } from '../ui/SharedUI';

interface DashboardModuleProps {
  db: DatabaseState;
  activeProduct: Infoproduct | null;
  settings: AppSettings;
  onSelectProduct: (id: string) => void;
  onSaveProduct: (product: Infoproduct, isNew: boolean) => void;
  onDeleteProduct: (id: string) => void;
  onClearDemoData: () => void;
  openCreateSignal?: number;
}

const STATUS_BADGE: Record<ProductStatus, { label: string; className: string }> = {
  investigando: { label: 'Investigando', className: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  en_prueba: { label: 'En Prueba', className: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  escalando: { label: 'Escalando', className: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  pausado: { label: 'Pausado', className: 'bg-slate-700/40 text-slate-400 border-slate-600/40' },
};

const EMPTY_FORM = {
  name: '',
  niche: '',
  producer: '',
  platform: 'Hotmart' as Infoproduct['platform'],
  priceUsd: 97,
  commissionPercent: 50,
  affiliateLink: '',
  salesPageUrl: '',
  status: 'investigando' as ProductStatus,
  promise: '',
};

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  db,
  activeProduct,
  settings,
  onSelectProduct,
  onSaveProduct,
  onDeleteProduct,
  onClearDemoData,
  openCreateSignal,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  React.useEffect(() => {
    if (openCreateSignal && openCreateSignal > 0) {
      openCreateModal();
    }
  }, [openCreateSignal]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product: Infoproduct) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      niche: product.niche,
      producer: product.producer,
      platform: product.platform,
      priceUsd: product.priceUsd,
      commissionPercent: product.commissionPercent,
      affiliateLink: product.affiliateLink,
      salesPageUrl: product.salesPageUrl,
      status: product.status,
      promise: product.promise,
    });
    setModalOpen(true);
  };

  const estimatedCommission = useMemo(
    () => Number(((Number(form.priceUsd) || 0) * ((Number(form.commissionPercent) || 0) / 100)).toFixed(2)),
    [form.priceUsd, form.commissionPercent]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const now = new Date().toISOString();
    const existing = editingId ? db.products.find((p) => p.id === editingId) : null;
    const product: Infoproduct = {
      id: existing ? existing.id : generateId('prod'),
      name: form.name.trim(),
      niche: form.niche.trim() || 'Sin nicho',
      producer: form.producer.trim() || 'Productor',
      platform: form.platform,
      priceUsd: Number(form.priceUsd) || 0,
      commissionPercent: Number(form.commissionPercent) || 0,
      estimatedCommissionUsd: estimatedCommission,
      affiliateLink: form.affiliateLink.trim(),
      salesPageUrl: form.salesPageUrl.trim(),
      status: form.status,
      promise: form.promise.trim(),
      isDemo: existing ? existing.isDemo : false,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };
    onSaveProduct(product, !existing);
    setModalOpen(false);
  };

  // Métricas del producto activo
  const activeCampaigns = useMemo(
    () => (activeProduct ? db.campaigns.filter((c) => c.productId === activeProduct.id) : []),
    [db.campaigns, activeProduct]
  );

  const summary = useMemo(() => {
    let totalSpend = 0;
    let totalCommissionRev = 0;
    let totalProductRev = 0;
    activeCampaigns.forEach((c) => {
      const m = calculateCampaignMetrics(c, settings);
      totalSpend += c.spendUsd;
      totalCommissionRev += m.commissionRevenueUsd;
      totalProductRev += m.totalProductRevenueUsd;
    });
    const netCommission = totalCommissionRev - totalSpend;
    const roasComm = totalSpend > 0 ? totalCommissionRev / totalSpend : 0;
    const roasProd = totalSpend > 0 ? totalProductRev / totalSpend : 0;
    return { totalSpend, totalCommissionRev, netCommission, roasComm, roasProd };
  }, [activeCampaigns, settings]);

  const radarEval = useMemo(
    () => evaluateRadar(activeProduct ? db.radars[activeProduct.id] : undefined),
    [db.radars, activeProduct]
  );

  const totalAssetsCount = useMemo(() => {
    if (!activeProduct) return 0;
    const id = activeProduct.id;
    return (
      db.ads.filter((a) => a.productId === id).length +
      db.instagramInsights.filter((i) => i.productId === id).length +
      db.vocEntries.filter((v) => v.productId === id).length +
      db.customerSegments.filter((s) => s.productId === id).length +
      db.competitors.filter((c) => c.productId === id).length +
      db.funnelSteps.filter((f) => f.productId === id).length +
      db.creativeAssets.filter((c) => c.productId === id).length
    );
  }, [db, activeProduct]);

  const chartData = useMemo(
    () =>
      activeCampaigns.map((c) => {
        const m = calculateCampaignMetrics(c, settings);
        return {
          name: c.name.length > 18 ? `${c.name.slice(0, 18)}…` : c.name,
          Inversión: Number(c.spendUsd.toFixed(2)),
          Comisiones: Number(m.commissionRevenueUsd.toFixed(2)),
        };
      }),
    [activeCampaigns, settings]
  );

  // Feed de hallazgos recientes clasificados por nivel de evidencia
  const recentFindings = useMemo(() => {
    if (!activeProduct) return [];
    const id = activeProduct.id;
    const items: {
      id: string;
      module: string;
      title: string;
      detail: string;
      evidenceLevel: EvidenceLevel;
      createdAt: string;
    }[] = [];

    db.ads
      .filter((a) => a.productId === id)
      .forEach((a) =>
        items.push({
          id: a.id,
          module: 'Espionaje Anuncios',
          title: `${a.advertiser} (${a.platform})`,
          detail: a.hook,
          evidenceLevel: a.evidenceLevel,
          createdAt: a.createdAt,
        })
      );

    db.vocEntries
      .filter((v) => v.productId === id)
      .forEach((v) =>
        items.push({
          id: v.id,
          module: 'Voz del Cliente',
          title: v.source,
          detail: `"${v.quote}"`,
          evidenceLevel: v.evidenceLevel,
          createdAt: v.createdAt,
        })
      );

    db.instagramInsights
      .filter((i) => i.productId === id)
      .forEach((i) =>
        items.push({
          id: i.id,
          module: 'Inteligencia IG',
          title: i.title,
          detail: i.content,
          evidenceLevel: i.evidenceLevel,
          createdAt: i.createdAt,
        })
      );

    db.creativeAssets
      .filter((c) => c.productId === id)
      .forEach((c) =>
        items.push({
          id: c.id,
          module: 'Lab. Creativo',
          title: `${c.type}: ${c.title}`,
          detail: c.justification.hypothesisToValidate,
          evidenceLevel: c.evidenceLevel,
          createdAt: c.createdAt,
        })
      );

    return items
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);
  }, [db, activeProduct]);

  const hasDemoProducts = db.products.some((p) => p.isDemo);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
            Panel de Inteligencia Comercial
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            {activeProduct
              ? `Contexto activo: ${activeProduct.name} • ${activeProduct.niche}`
              : 'Crea o selecciona un infoproducto para comenzar tu investigación.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasDemoProducts && (
            <button
              type="button"
              onClick={onClearDemoData}
              className="btn-secondary text-xs"
              title="Elimina únicamente los 3 infoproductos de ejemplo"
            >
              <Eraser className="w-3.5 h-3.5 text-amber-400" /> Limpiar datos demo
            </button>
          )}
          <button type="button" onClick={openCreateModal} className="btn-gold text-xs sm:text-sm">
            <Plus className="w-4 h-4" /> Nuevo Infoproducto
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Resultado Neto Comisiones"
          value={formatCurrency(summary.netCommission)}
          sublabel={`Ingresos ${formatCurrency(summary.totalCommissionRev)} − Gasto ${formatCurrency(summary.totalSpend)}`}
          icon={<DollarSign className="w-4 h-4" />}
          accent={summary.netCommission >= 0 ? 'emerald' : 'red'}
        />
        <KpiCard
          label="ROAS Comisiones vs. Producto"
          value={`${summary.roasComm.toFixed(2)}x`}
          sublabel={`ROAS sobre valor total producto: ${summary.roasProd.toFixed(2)}x`}
          icon={<TrendingUp className="w-4 h-4" />}
          accent="gold"
        />
        <KpiCard
          label="Score Radar (0–100)"
          value={`${radarEval.totalScore}/100`}
          sublabel={radarEval.verdict}
          icon={<RadarIcon className="w-4 h-4" />}
          accent="sky"
        />
        <KpiCard
          label="Activos Investigados"
          value={String(totalAssetsCount)}
          sublabel="Anuncios, IG, VoC, avatares, embudos y creativos"
          icon={<FolderKanban className="w-4 h-4" />}
          accent="slate"
        />
      </div>

      {/* Gráfico + Feed de hallazgos */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3 card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Inversión Publicitaria vs. Comisiones Generadas (USD)
              </h2>
              <p className="text-xs text-slate-400">
                Comparativa por campaña del infoproducto activo
              </p>
            </div>
          </div>
          {chartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A101F',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                    }}
                    formatter={(val: number) => formatCurrency(val)}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Inversión" fill="#475569" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Comisiones" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              Registra campañas en el Módulo 9 para visualizar el gráfico de inversión vs. comisiones.
            </div>
          )}
        </div>

        <div className="xl:col-span-2 card-surface p-5 flex flex-col">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Hallazgos Recientes por Nivel de Evidencia
            </h2>
            <p className="text-xs text-slate-400">
              Separación estricta entre hechos observados, interpretaciones e hipótesis
            </p>
          </div>
          {recentFindings.length > 0 ? (
            <div className="space-y-2.5 overflow-y-auto max-h-64 pr-1">
              {recentFindings.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg bg-[#050811] border border-slate-800/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-semibold text-slate-300">{item.module}</span>
                    <EvidenceBadge level={item.evidenceLevel} />
                  </div>
                  <div className="text-xs font-medium text-slate-200 truncate">{item.title}</div>
                  <p className="text-xs text-slate-400 line-clamp-2">{item.detail}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl p-6 text-center">
              Aún no hay hallazgos registrados para este infoproducto.
            </div>
          )}
        </div>
      </div>

      {/* Portafolio de Infoproductos (CRUD) */}
      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Portafolio de Infoproductos ({db.products.length})
            </h2>
            <p className="text-xs text-slate-400">
              Haz clic en un producto para activarlo en todos los módulos de investigación y campañas
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#070C18] text-slate-400 uppercase tracking-wider font-mono text-[11px]">
              <tr>
                <th className="px-4 py-3">Infoproducto</th>
                <th className="px-4 py-3">Plataforma</th>
                <th className="px-4 py-3 text-right">Precio</th>
                <th className="px-4 py-3 text-right">Comisión</th>
                <th className="px-4 py-3 text-center">Score Radar</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {db.products.map((product) => {
                const isSelected = activeProduct?.id === product.id;
                const score = evaluateRadar(db.radars[product.id]).totalScore;
                const badge = STATUS_BADGE[product.status];
                return (
                  <tr
                    key={product.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-[#D4AF37]/8' : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.id)}
                        className="text-left group"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-100 group-hover:text-[#E5BE5C] transition-colors">
                            {product.name}
                          </span>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#D4AF37]/20 text-[#E5BE5C]">
                              <CheckCircle2 className="w-3 h-3" /> Activo
                            </span>
                          )}
                          {product.isDemo && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                              Demo
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {product.niche} • {product.producer}
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">{product.platform}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-200">
                      {formatCurrency(product.priceUsd)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono">
                      <div className="text-[#E5BE5C] font-semibold">
                        {formatCurrency(product.estimatedCommissionUsd)}
                      </div>
                      <div className="text-[10px] text-slate-500">{product.commissionPercent}%</div>
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono font-semibold text-slate-200">
                      {score}/100
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2 py-0.5 rounded-md border text-[11px] ${badge.className}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        {product.salesPageUrl && (
                          <a
                            href={product.salesPageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                            title="Abrir página de ventas"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#E5BE5C] hover:bg-slate-800"
                          title="Editar infoproducto"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40"
                          title="Eliminar infoproducto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {db.products.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    No hay infoproductos registrados. Haz clic en &ldquo;Nuevo Infoproducto&rdquo; para comenzar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear / Editar Infoproducto */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Infoproducto' : 'Registrar Nuevo Infoproducto'}
        subtitle="La comisión estimada en USD se calcula automáticamente a partir del precio y porcentaje."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Nombre del Infoproducto *
              </label>
              <input
                type="text"
                required
                className="input-dark"
                placeholder="Ej. Curso de Fotografía con Smartphone Pro"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Nicho / Mercado</label>
              <input
                type="text"
                className="input-dark"
                placeholder="Ej. Creatividad, Finanzas, Salud..."
                value={form.niche}
                onChange={(e) => setForm({ ...form, niche: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Productor / Marca</label>
              <input
                type="text"
                className="input-dark"
                placeholder="Nombre del experto o academia"
                value={form.producer}
                onChange={(e) => setForm({ ...form, producer: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Plataforma</label>
              <select
                className="input-dark"
                value={form.platform}
                onChange={(e) =>
                  setForm({ ...form, platform: e.target.value as Infoproduct['platform'] })
                }
              >
                <option value="Hotmart">Hotmart</option>
                <option value="Kiwify">Kiwify</option>
                <option value="ClickBank">ClickBank</option>
                <option value="Digistore24">Digistore24</option>
                <option value="Propio">Propio</option>
                <option value="Otra">Otra</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Estado</label>
              <select
                className="input-dark"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProductStatus })}
              >
                <option value="investigando">Investigando</option>
                <option value="en_prueba">En Prueba</option>
                <option value="escalando">Escalando</option>
                <option value="pausado">Pausado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Precio del Producto (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-dark font-mono"
                value={form.priceUsd}
                onChange={(e) => setForm({ ...form, priceUsd: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Porcentaje de Comisión (%)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                max="100"
                className="input-dark font-mono"
                value={form.commissionPercent}
                onChange={(e) =>
                  setForm({ ...form, commissionPercent: parseFloat(e.target.value) || 0 })
                }
              />
            </div>

            <div className="sm:col-span-2 p-3 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-between">
              <span className="text-xs text-slate-300">Comisión estimada por venta (USD):</span>
              <span className="text-base font-bold font-mono text-[#E5BE5C]">
                {formatCurrency(estimatedCommission)}
              </span>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Promesa Principal del Producto
              </label>
              <textarea
                rows={2}
                className="input-dark"
                placeholder="Promesa observable en la página de ventas..."
                value={form.promise}
                onChange={(e) => setForm({ ...form, promise: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                URL Página de Ventas
              </label>
              <input
                type="url"
                className="input-dark"
                placeholder="https://..."
                value={form.salesPageUrl}
                onChange={(e) => setForm({ ...form, salesPageUrl: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Enlace de Afiliado
              </label>
              <input
                type="url"
                className="input-dark"
                placeholder="https://go.hotmart.com/..."
                value={form.affiliateLink}
                onChange={(e) => setForm({ ...form, affiliateLink: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? 'Guardar Cambios' : 'Crear Infoproducto'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
