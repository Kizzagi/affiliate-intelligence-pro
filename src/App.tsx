import { useEffect, useMemo, useState } from 'react';
import { Menu, ShieldCheck } from 'lucide-react';
import {
  AdRecord,
  AppSettings,
  CampaignRecord,
  Competitor,
  CreativeAsset,
  CustomerSegment,
  DatabaseState,
  FunnelStep,
  Infoproduct,
  InstagramInsight,
  NavSection,
  OpportunityRadar,
  VocEntry,
} from './types';
import { storageService } from './services/storageService';
import { createDefaultRadar } from './data/demoData';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardModule } from './components/modules/DashboardModule';
import { RadarModule } from './components/modules/RadarModule';
import { AdsInstagramModule } from './components/modules/AdsInstagramModule';
import { VocAvatarModule } from './components/modules/VocAvatarModule';
import { CompetitorsFunnelsModule } from './components/modules/CompetitorsFunnelsModule';
import { CreativeLabModule } from './components/modules/CreativeLabModule';
import { CampaignsModule } from './components/modules/CampaignsModule';
import { SettingsModule } from './components/modules/SettingsModule';

const VALID_SECTIONS: NavSection[] = [
  'dashboard',
  'radar',
  'ads_instagram',
  'voc_avatar',
  'competitors_funnels',
  'creative_lab',
  'campaigns',
  'settings',
];

function getInitialSectionFromHash(): NavSection {
  const hash = window.location.hash.replace(/^#\/?/, '') as NavSection;
  return VALID_SECTIONS.includes(hash) ? hash : 'dashboard';
}

export function App() {
  const [db, setDb] = useState<DatabaseState>(() => storageService.loadState());
  const [settings, setSettings] = useState<AppSettings>(() => storageService.loadSettings());
  const [activeSection, setActiveSection] = useState<NavSection>(getInitialSectionFromHash);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createProductSignal, setCreateProductSignal] = useState(0);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const showToast = (message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3200);
  };

  // Persistencia automática en cada cambio
  useEffect(() => {
    storageService.saveState(db);
  }, [db]);

  // Navegación segura por hash (cero 404 en GitHub Pages)
  useEffect(() => {
    const onHashChange = () => setActiveSection(getInitialSectionFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (section: NavSection) => {
    setActiveSection(section);
    if (window.location.hash !== `#/${section}`) {
      window.location.hash = `#/${section}`;
    }
  };

  const activeProduct = useMemo(
    () => db.products.find((p) => p.id === db.activeProductId) ?? db.products[0] ?? null,
    [db.products, db.activeProductId]
  );

  const handleSelectProduct = (id: string) => {
    setDb((prev) => ({ ...prev, activeProductId: id }));
  };

  const handleSaveProduct = (product: Infoproduct, isNew: boolean) => {
    setDb((prev) => {
      const products = isNew
        ? [product, ...prev.products]
        : prev.products.map((p) => (p.id === product.id ? product : p));
      const radars = isNew
        ? { ...prev.radars, [product.id]: createDefaultRadar(product.id) }
        : prev.radars;
      return {
        ...prev,
        products,
        radars,
        activeProductId: product.id,
      };
    });
    showToast(isNew ? 'Infoproducto creado y activado.' : 'Infoproducto actualizado.');
  };

  const handleDeleteProduct = (id: string) => {
    setDb((prev) => {
      const products = prev.products.filter((p) => p.id !== id);
      const radars = { ...prev.radars };
      delete radars[id];
      return {
        ...prev,
        products,
        radars,
        activeProductId:
          prev.activeProductId === id ? products[0]?.id ?? null : prev.activeProductId,
        ads: prev.ads.filter((x) => x.productId !== id),
        instagramInsights: prev.instagramInsights.filter((x) => x.productId !== id),
        vocEntries: prev.vocEntries.filter((x) => x.productId !== id),
        customerSegments: prev.customerSegments.filter((x) => x.productId !== id),
        competitors: prev.competitors.filter((x) => x.productId !== id),
        funnelSteps: prev.funnelSteps.filter((x) => x.productId !== id),
        creativeAssets: prev.creativeAssets.filter((x) => x.productId !== id),
        campaigns: prev.campaigns.filter((x) => x.productId !== id),
      };
    });
    showToast('Infoproducto y registros asociados eliminados.');
  };

  // Backup JSON
  const handleExportJson = () => {
    const content = storageService.exportBackupJson(db);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `affiliate-intelligence-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Copia de seguridad JSON descargada.');
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = storageService.importBackupJson(String(reader.result || ''));
        setDb(imported);
        showToast('Copia de seguridad restaurada correctamente.');
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Error al importar el archivo JSON.',
          'error'
        );
      }
    };
    reader.readAsText(file);
  };

  const handleClearDemoData = () => {
    const next = storageService.clearDemoData(db);
    setDb(next);
    showToast('Datos de demostración eliminados.');
  };

  const handleResetDemoData = () => {
    const next = storageService.resetToDemoData();
    setDb(next);
    showToast('Ejemplos iniciales restaurados.');
  };

  const handleSaveSettings = (next: AppSettings) => {
    storageService.saveSettings(next);
    setSettings(next);
    showToast('Configuración guardada en tu navegador.');
  };

  // Datos filtrados por producto activo
  const activeId = activeProduct?.id ?? '';
  const productAds = useMemo(() => db.ads.filter((x) => x.productId === activeId), [db.ads, activeId]);
  const productIg = useMemo(
    () => db.instagramInsights.filter((x) => x.productId === activeId),
    [db.instagramInsights, activeId]
  );
  const productVoc = useMemo(
    () => db.vocEntries.filter((x) => x.productId === activeId),
    [db.vocEntries, activeId]
  );
  const productSegments = useMemo(
    () => db.customerSegments.filter((x) => x.productId === activeId),
    [db.customerSegments, activeId]
  );
  const productCompetitors = useMemo(
    () => db.competitors.filter((x) => x.productId === activeId),
    [db.competitors, activeId]
  );
  const productFunnels = useMemo(
    () => db.funnelSteps.filter((x) => x.productId === activeId),
    [db.funnelSteps, activeId]
  );
  const productCreatives = useMemo(
    () => db.creativeAssets.filter((x) => x.productId === activeId),
    [db.creativeAssets, activeId]
  );
  const productCampaigns = useMemo(
    () => db.campaigns.filter((x) => x.productId === activeId),
    [db.campaigns, activeId]
  );

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={navigateTo}
        products={db.products}
        activeProductId={activeProduct?.id ?? null}
        onSelectProduct={handleSelectProduct}
        onQuickCreateProduct={() => {
          navigateTo('dashboard');
          setCreateProductSignal((n) => n + 1);
        }}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar móvil */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#0A101F]/95 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="Abrir menú"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
            <ShieldCheck className="w-4 h-4 text-[#E5BE5C]" />
            <span>Affiliate Intelligence Pro</span>
          </div>
          <div className="w-9" />
        </header>

        {/* Contenido principal */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardModule
              db={db}
              activeProduct={activeProduct}
              settings={settings}
              onSelectProduct={handleSelectProduct}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onClearDemoData={handleClearDemoData}
              openCreateSignal={createProductSignal}
            />
          )}

          {activeSection === 'radar' && (
            <RadarModule
              activeProduct={activeProduct}
              radar={activeProduct ? db.radars[activeProduct.id] : undefined}
              onUpdateRadar={(updated: OpportunityRadar) =>
                setDb((prev) => ({
                  ...prev,
                  radars: { ...prev.radars, [updated.productId]: updated },
                }))
              }
            />
          )}

          {activeSection === 'ads_instagram' && (
            <AdsInstagramModule
              activeProduct={activeProduct}
              ads={productAds}
              instagramInsights={productIg}
              onAddAd={(ad: AdRecord) => {
                setDb((prev) => ({ ...prev, ads: [ad, ...prev.ads] }));
                showToast('Anuncio registrado.');
              }}
              onDeleteAd={(id) =>
                setDb((prev) => ({ ...prev, ads: prev.ads.filter((x) => x.id !== id) }))
              }
              onAddInstagramInsights={(items: InstagramInsight[]) => {
                setDb((prev) => ({
                  ...prev,
                  instagramInsights: [...items, ...prev.instagramInsights],
                }));
                showToast(`${items.length} hallazgo(s) de Instagram guardado(s).`);
              }}
              onDeleteInstagramInsight={(id) =>
                setDb((prev) => ({
                  ...prev,
                  instagramInsights: prev.instagramInsights.filter((x) => x.id !== id),
                }))
              }
            />
          )}

          {activeSection === 'voc_avatar' && (
            <VocAvatarModule
              activeProduct={activeProduct}
              vocEntries={productVoc}
              segments={productSegments}
              onAddVoc={(entry: VocEntry) => {
                setDb((prev) => ({ ...prev, vocEntries: [entry, ...prev.vocEntries] }));
                showToast('Cita VoC guardada.');
              }}
              onDeleteVoc={(id) =>
                setDb((prev) => ({
                  ...prev,
                  vocEntries: prev.vocEntries.filter((x) => x.id !== id),
                }))
              }
              onAddSegment={(seg: CustomerSegment) => {
                setDb((prev) => ({
                  ...prev,
                  customerSegments: [seg, ...prev.customerSegments],
                }));
                showToast('Segmento de cliente ideal guardado.');
              }}
              onDeleteSegment={(id) =>
                setDb((prev) => ({
                  ...prev,
                  customerSegments: prev.customerSegments.filter((x) => x.id !== id),
                }))
              }
            />
          )}

          {activeSection === 'competitors_funnels' && (
            <CompetitorsFunnelsModule
              activeProduct={activeProduct}
              competitors={productCompetitors}
              funnelSteps={productFunnels}
              onAddCompetitor={(comp: Competitor) => {
                setDb((prev) => ({ ...prev, competitors: [comp, ...prev.competitors] }));
                showToast('Competidor registrado.');
              }}
              onDeleteCompetitor={(id) =>
                setDb((prev) => ({
                  ...prev,
                  competitors: prev.competitors.filter((x) => x.id !== id),
                }))
              }
              onAddFunnelStep={(step: FunnelStep) => {
                setDb((prev) => ({ ...prev, funnelSteps: [...prev.funnelSteps, step] }));
                showToast('Paso del embudo guardado.');
              }}
              onDeleteFunnelStep={(id) =>
                setDb((prev) => ({
                  ...prev,
                  funnelSteps: prev.funnelSteps.filter((x) => x.id !== id),
                }))
              }
            />
          )}

          {activeSection === 'creative_lab' && (
            <CreativeLabModule
              activeProduct={activeProduct}
              segments={productSegments}
              vocEntries={productVoc}
              competitors={productCompetitors}
              creativeAssets={productCreatives}
              settings={settings}
              onSaveAsset={(asset: CreativeAsset) => {
                setDb((prev) => ({ ...prev, creativeAssets: [asset, ...prev.creativeAssets] }));
                showToast('Pieza guardada en la biblioteca creativa.');
              }}
              onDeleteAsset={(id) =>
                setDb((prev) => ({
                  ...prev,
                  creativeAssets: prev.creativeAssets.filter((x) => x.id !== id),
                }))
              }
              onGoToSettings={() => navigateTo('settings')}
            />
          )}

          {activeSection === 'campaigns' && (
            <CampaignsModule
              activeProduct={activeProduct}
              campaigns={productCampaigns}
              settings={settings}
              onSaveCampaign={(campaign: CampaignRecord, isNew: boolean) => {
                setDb((prev) => ({
                  ...prev,
                  campaigns: isNew
                    ? [campaign, ...prev.campaigns]
                    : prev.campaigns.map((c) => (c.id === campaign.id ? campaign : c)),
                }));
                showToast(isNew ? 'Campaña registrada.' : 'Métricas de campaña actualizadas.');
              }}
              onDeleteCampaign={(id) =>
                setDb((prev) => ({
                  ...prev,
                  campaigns: prev.campaigns.filter((x) => x.id !== id),
                }))
              }
            />
          )}

          {activeSection === 'settings' && (
            <SettingsModule
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onClearDemoData={handleClearDemoData}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border text-xs font-medium shadow-2xl ${
            toast.tone === 'error'
              ? 'bg-red-950/95 border-red-700 text-red-200'
              : 'bg-[#0F172A]/95 border-[#D4AF37]/50 text-[#E5BE5C]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
