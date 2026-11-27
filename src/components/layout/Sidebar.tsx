import React, { useRef } from 'react';
import {
  LayoutDashboard,
  Radar,
  Megaphone,
  MessageSquareQuote,
  GitBranch,
  Sparkles,
  BarChart3,
  Settings,
  Download,
  Upload,
  ShieldCheck,
  X,
  Plus,
} from 'lucide-react';
import { Infoproduct, NavSection } from '../../types';
import { formatCurrency } from '../../utils/calculations';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  products: Infoproduct[];
  activeProductId: string | null;
  onSelectProduct: (id: string) => void;
  onQuickCreateProduct: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; tag?: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Panel Principal', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'radar', label: 'Radar de Oportunidades', tag: 'M1', icon: <Radar className="w-4 h-4" /> },
  { id: 'ads_instagram', label: 'Anuncios & Instagram', tag: 'M2-3', icon: <Megaphone className="w-4 h-4" /> },
  { id: 'voc_avatar', label: 'Voz del Cliente & Avatar', tag: 'M4-7', icon: <MessageSquareQuote className="w-4 h-4" /> },
  { id: 'competitors_funnels', label: 'Competencia & Embudos', tag: 'M5-6', icon: <GitBranch className="w-4 h-4" /> },
  { id: 'creative_lab', label: 'Lab. Creatividad & IA', tag: 'M8', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'campaigns', label: 'Control de Campañas', tag: 'M9', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'settings', label: 'Ajustes & API IA', icon: <Settings className="w-4 h-4" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  products,
  activeProductId,
  onSelectProduct,
  onQuickCreateProduct,
  onExportJson,
  onImportJson,
  mobileOpen,
  onCloseMobile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeProduct = products.find((p) => p.id === activeProductId) ?? null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
      e.target.value = '';
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0A101F] border-r border-slate-800/90 w-72">
      {/* Brand */}
      <div className="px-4 py-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#8C6D1F] flex items-center justify-center shadow-lg shadow-[#D4AF37]/15">
            <ShieldCheck className="w-5 h-5 text-[#050811]" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-100 leading-tight">
              Affiliate Intelligence
            </div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#E5BE5C]">
              PRO • PRIVATE SUITE
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          aria-label="Cerrar menú"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Selector Global de Infoproducto Activo */}
      <div className="p-3.5 border-b border-slate-800/80 bg-[#070C18]">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Infoproducto Activo
          </span>
          <button
            type="button"
            onClick={() => {
              onQuickCreateProduct();
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#E5BE5C] hover:underline"
          >
            <Plus className="w-3 h-3" /> Nuevo
          </button>
        </div>

        {products.length > 0 ? (
          <>
            <select
              className="w-full bg-[#0F172A] border border-[#D4AF37]/40 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-100 focus:outline-none focus:border-[#E5BE5C]"
              value={activeProductId ?? ''}
              onChange={(e) => onSelectProduct(e.target.value)}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {activeProduct && (
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-0.5">
                <span className="truncate max-w-[130px]">{activeProduct.platform}</span>
                <span className="font-mono text-[#E5BE5C] font-semibold">
                  Com. {formatCurrency(activeProduct.estimatedCommissionUsd)}
                </span>
              </div>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              onQuickCreateProduct();
              onCloseMobile();
            }}
            className="w-full btn-gold text-xs py-2"
          >
            <Plus className="w-3.5 h-3.5" /> Crear primer infoproducto
          </button>
        )}
      </div>

      {/* Navegación principal */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#D4AF37]/15 text-[#E5BE5C] border border-[#D4AF37]/30 shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className={isActive ? 'text-[#E5BE5C]' : 'text-slate-400'}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.tag && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-[#D4AF37]/20 text-[#E5BE5C]'
                      : 'bg-slate-800/80 text-slate-400'
                  }`}
                >
                  {item.tag}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Respaldo Portátil JSON */}
      <div className="p-3.5 border-t border-slate-800/80 bg-[#070C18] space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Copia de Seguridad Local (JSON)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#E5BE5C] hover:bg-[#D4AF37]/25 transition-colors"
            title="Descargar todos tus datos en un archivo JSON"
          >
            <Download className="w-3.5 h-3.5" /> Exportar
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-[#0F172A] border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors"
            title="Restaurar una copia de seguridad JSON"
          >
            <Upload className="w-3.5 h-3.5" /> Importar
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChange}
        />
        <p className="text-[10px] text-slate-500 leading-snug">
          Tus datos se guardan localmente en este navegador (costo $0). Exporta tu JSON periódicamente.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
