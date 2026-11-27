import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, DollarSign, TrendingUp, Target, ShieldAlert } from 'lucide-react';
import { AppSettings, CampaignRecord, Infoproduct } from '../../types';
import {
  calculateCampaignMetrics,
  formatCurrency,
  generateId,
} from '../../utils/calculations';
import {
  EmptyState,
  EvidenceBadge,
  KpiCard,
  MethodologicalNotice,
  Modal,
} from '../ui/SharedUI';

interface CampaignsModuleProps {
  activeProduct: Infoproduct | null;
  campaigns: CampaignRecord[];
  settings: AppSettings;
  onSaveCampaign: (campaign: CampaignRecord, isNew: boolean) => void;
  onDeleteCampaign: (id: string) => void;
}

export const CampaignsModule: React.FC<CampaignsModuleProps> = ({
  activeProduct,
  campaigns,
  settings,
  onSaveCampaign,
  onDeleteCampaign,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const buildEmptyForm = () => ({
    name: '',
    platform: 'Meta Ads' as CampaignRecord['platform'],
    adCreativeRef: '',
    startDate: new Date().toISOString().slice(0, 10),
    status: 'activa' as CampaignRecord['status'],
    spendUsd: 0,
    impressions: 0,
    reach: 0,
    clicks: 0,
    leads: 0,
    sales: 0,
    commissionPerSaleUsd: activeProduct?.estimatedCommissionUsd ?? 0,
    productPriceUsd: activeProduct?.priceUsd ?? 0,
    notes: '',
  });

  const [form, setForm] = useState(buildEmptyForm);

  const openCreate = () => {
    setEditingId(null);
    setForm(buildEmptyForm());
    setModalOpen(true);
  };

  const openEdit = (c: CampaignRecord) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      platform: c.platform,
      adCreativeRef: c.adCreativeRef,
      startDate: c.startDate,
      status: c.status,
      spendUsd: c.spendUsd,
      impressions: c.impressions,
      reach: c.reach,
      clicks: c.clicks,
      leads: c.leads,
      sales: c.sales,
      commissionPerSaleUsd: c.commissionPerSaleUsd,
      productPriceUsd: c.productPriceUsd,
      notes: c.notes,
    });
    setModalOpen(true);
  };

  const totals = useMemo(() => {
    let spend = 0;
    let commRev = 0;
    let prodRev = 0;
    let sales = 0;
    campaigns.forEach((c) => {
      const m = calculateCampaignMetrics(c, settings);
      spend += c.spendUsd;
      commRev += m.commissionRevenueUsd;
      prodRev += m.totalProductRevenueUsd;
      sales += c.sales;
    });
    return {
      spend,
      commRev,
      net: commRev - spend,
      roasComm: spend > 0 ? commRev / spend : 0,
      roasProd: spend > 0 ? prodRev / spend : 0,
      sales,
    };
  }, [campaigns, settings]);

  if (!activeProduct) {
    return (
      <EmptyState
        title="Sin infoproducto activo"
        description="Selecciona un infoproducto para registrar y optimizar tus campañas publicitarias."
      />
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const existing = editingId ? campaigns.find((c) => c.id === editingId) : null;
    const record: CampaignRecord = {
      id: existing ? existing.id : generateId('camp'),
      productId: activeProduct.id,
      name: form.name.trim(),
      platform: form.platform,
      adCreativeRef: form.adCreativeRef.trim(),
      startDate: form.startDate,
      status: form.status,
      spendUsd: Number(form.spendUsd) || 0,
      impressions: Number(form.impressions) || 0,
      reach: Number(form.reach) || 0,
      clicks: Number(form.clicks) || 0,
      leads: Number(form.leads) || 0,
      sales: Number(form.sales) || 0,
      commissionPerSaleUsd: Number(form.commissionPerSaleUsd) || 0,
      productPriceUsd: Number(form.productPriceUsd) || 0,
      notes: form.notes.trim(),
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };
    onSaveCampaign(record, !existing);
    setModalOpen(false);
  };

  const recToneClasses = {
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    blue: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    red: 'bg-red-500/15 text-red-300 border-red-500/30',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[#E5BE5C]">
            Módulo 9 • Analítica Real & Motor de Decisiones
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
            Control y Optimización de Campañas — {activeProduct.name}
          </h1>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold text-xs sm:text-sm">
          <Plus className="w-4 h-4" /> Registrar Campaña / Anuncio
        </button>
      </div>

      <MethodologicalNotice title="Reglas Estrictas de Rentabilidad y Muestra">
        El sistema separa obligatoriamente el <strong>ROAS sobre Comisiones de Afiliado</strong>{' '}
        (tu rentabilidad real) del <strong>ROAS sobre Valor Total del Producto</strong> (facturación
        bruta del productor). Además, <strong>nunca declara un anuncio como ganador</strong> si la
        muestra es inferior a {settings.minImpressionsForDecision.toLocaleString('es-ES')} impresiones
        o {settings.minSalesForWinner} ventas comprobadas.
      </MethodologicalNotice>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Resultado Neto Real"
          value={formatCurrency(totals.net)}
          sublabel={`Comisiones ${formatCurrency(totals.commRev)} − Gasto ${formatCurrency(totals.spend)}`}
          icon={<DollarSign className="w-4 h-4" />}
          accent={totals.net >= 0 ? 'emerald' : 'red'}
        />
        <KpiCard
          label="ROAS sobre Comisiones"
          value={`${totals.roasComm.toFixed(2)}x`}
          sublabel="Fórmula: Ingresos por Comisiones / Gasto"
          icon={<TrendingUp className="w-4 h-4" />}
          accent="gold"
        />
        <KpiCard
          label="ROAS Valor Total Producto"
          value={`${totals.roasProd.toFixed(2)}x`}
          sublabel="Fórmula: (Ventas × Precio Producto) / Gasto"
          icon={<Target className="w-4 h-4" />}
          accent="sky"
        />
        <KpiCard
          label="Ventas Comprobadas"
          value={String(totals.sales)}
          sublabel={`${campaigns.length} campaña(s) registrada(s)`}
          icon={<ShieldAlert className="w-4 h-4" />}
          accent="slate"
        />
      </div>

      {/* Tabla de Campañas */}
      {campaigns.length > 0 ? (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#070C18] text-slate-400 uppercase font-mono text-[10px]">
                <tr>
                  <th className="px-3.5 py-3">Campaña / Creativo</th>
                  <th className="px-3 py-3 text-right">Gasto</th>
                  <th className="px-3 py-3 text-right">Imp. / Alcance</th>
                  <th className="px-3 py-3 text-right">CTR / CPC</th>
                  <th className="px-3 py-3 text-right">Leads / CPL</th>
                  <th className="px-3 py-3 text-right">Ventas / CPA</th>
                  <th className="px-3 py-3 text-right">ROAS Com.</th>
                  <th className="px-3 py-3 text-right">ROAS Prod.</th>
                  <th className="px-3 py-3 text-right">Neto</th>
                  <th className="px-3.5 py-3">Recomendación</th>
                  <th className="px-3 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {campaigns.map((c) => {
                  const m = calculateCampaignMetrics(c, settings);
                  return (
                    <tr key={c.id} className="hover:bg-slate-800/25 align-top">
                      <td className="px-3.5 py-3.5 min-w-[200px]">
                        <div className="font-semibold text-slate-100">{c.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {c.platform} • {c.startDate}
                        </div>
                        {c.adCreativeRef && (
                          <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[220px]">
                            {c.adCreativeRef}
                          </div>
                        )}
                        <div className="mt-1.5">
                          <EvidenceBadge
                            level={m.hasSufficientSample ? 'resultado_comprobado' : 'hipotesis'}
                          />
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-slate-200">
                        {formatCurrency(c.spendUsd)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-slate-300">
                        <div>{c.impressions.toLocaleString('es-ES')}</div>
                        <div className="text-[10px] text-slate-500">
                          {c.reach.toLocaleString('es-ES')}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono">
                        <div className="text-slate-200">{m.ctrPercent.toFixed(2)}%</div>
                        <div className="text-[10px] text-slate-500">{formatCurrency(m.cpcUsd)}</div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono">
                        <div className="text-slate-200">{c.leads}</div>
                        <div className="text-[10px] text-slate-500">
                          {c.leads > 0 ? formatCurrency(m.cplUsd) : '—'}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono">
                        <div className="text-slate-100 font-semibold">{c.sales}</div>
                        <div className="text-[10px] text-slate-500">
                          {c.sales > 0 ? formatCurrency(m.cpaUsd) : '—'}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono font-bold text-[#E5BE5C]">
                        {m.roasCommission.toFixed(2)}x
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-sky-300">
                        {m.roasProduct.toFixed(2)}x
                      </td>
                      <td
                        className={`px-3 py-3.5 text-right font-mono font-semibold ${
                          m.netResultUsd >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {formatCurrency(m.netResultUsd)}
                      </td>
                      <td className="px-3.5 py-3.5 min-w-[210px]">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                            recToneClasses[m.recommendation.tone]
                          }`}
                        >
                          {m.recommendation.label}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                          {m.recommendation.reason}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            className="p-1.5 text-slate-400 hover:text-[#E5BE5C]"
                            title="Editar métricas"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCampaign(c.id)}
                            className="p-1.5 text-slate-400 hover:text-red-400"
                            title="Eliminar campaña"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="Sin campañas registradas"
          description="Registra tus campañas o conjuntos de anuncios para calcular automáticamente CTR, CPC, CPL, CPA, ROAS sobre comisiones y recomendaciones."
          action={
            <button type="button" onClick={openCreate} className="btn-gold text-xs">
              <Plus className="w-4 h-4" /> Registrar primera campaña
            </button>
          }
        />
      )}

      {/* Modal Campaña */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Actualizar Métricas de Campaña' : 'Registrar Campaña / Anuncio'}
        subtitle="CTR, CPC, CPL, CPA, ROAS sobre Comisiones y ROAS sobre Valor del Producto se calculan automáticamente."
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Nombre de Campaña / Conjunto *
              </label>
              <input
                type="text"
                required
                className="input-dark"
                placeholder="Ej. TEST-HookDiagnostico-V1"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Plataforma</label>
              <select
                className="input-dark"
                value={form.platform}
                onChange={(e) =>
                  setForm({ ...form, platform: e.target.value as CampaignRecord['platform'] })
                }
              >
                <option value="Meta Ads">Meta Ads</option>
                <option value="TikTok Ads">TikTok Ads</option>
                <option value="Google Ads">Google Ads</option>
                <option value="YouTube Ads">YouTube Ads</option>
                <option value="Orgánico / Reels">Orgánico / Reels</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Estado</label>
              <select
                className="input-dark"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as CampaignRecord['status'] })
                }
              >
                <option value="activa">Activa</option>
                <option value="pausada">Pausada</option>
                <option value="finalizada">Finalizada</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Creativo / Ángulo Asociado
              </label>
              <input
                type="text"
                className="input-dark"
                value={form.adCreativeRef}
                onChange={(e) => setForm({ ...form, adCreativeRef: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Fecha Inicio</label>
              <input
                type="date"
                className="input-dark"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Gasto Publicitario (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-dark font-mono"
                value={form.spendUsd}
                onChange={(e) => setForm({ ...form, spendUsd: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Impresiones</label>
              <input
                type="number"
                min="0"
                className="input-dark font-mono"
                value={form.impressions}
                onChange={(e) => setForm({ ...form, impressions: parseInt(e.target.value, 10) || 0 })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Alcance</label>
              <input
                type="number"
                min="0"
                className="input-dark font-mono"
                value={form.reach}
                onChange={(e) => setForm({ ...form, reach: parseInt(e.target.value, 10) || 0 })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Clics</label>
              <input
                type="number"
                min="0"
                className="input-dark font-mono"
                value={form.clicks}
                onChange={(e) => setForm({ ...form, clicks: parseInt(e.target.value, 10) || 0 })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Leads</label>
              <input
                type="number"
                min="0"
                className="input-dark font-mono"
                value={form.leads}
                onChange={(e) => setForm({ ...form, leads: parseInt(e.target.value, 10) || 0 })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Ventas Comprobadas
              </label>
              <input
                type="number"
                min="0"
                className="input-dark font-mono"
                value={form.sales}
                onChange={(e) => setForm({ ...form, sales: parseInt(e.target.value, 10) || 0 })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#E5BE5C] mb-1">
                Comisión por Venta (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-dark font-mono"
                value={form.commissionPerSaleUsd}
                onChange={(e) =>
                  setForm({ ...form, commissionPerSaleUsd: parseFloat(e.target.value) || 0 })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-sky-400 mb-1">
                Precio Total del Producto (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-dark font-mono"
                value={form.productPriceUsd}
                onChange={(e) =>
                  setForm({ ...form, productPriceUsd: parseFloat(e.target.value) || 0 })
                }
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">Notas</label>
              <textarea
                rows={2}
                className="input-dark"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? 'Guardar Métricas' : 'Guardar Campaña'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
