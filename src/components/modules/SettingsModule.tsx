import React, { useRef, useState } from 'react';
import {
  KeyRound,
  Eye,
  EyeOff,
  Save,
  Download,
  Upload,
  RotateCcw,
  Eraser,
  ShieldCheck,
} from 'lucide-react';
import { AppSettings } from '../../types';
import { MethodologicalNotice } from '../ui/SharedUI';

interface SettingsModuleProps {
  settings: AppSettings;
  onSaveSettings: (next: AppSettings) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClearDemoData: () => void;
  onResetDemoData: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  settings,
  onSaveSettings,
  onExportJson,
  onImportJson,
  onClearDemoData,
  onResetDemoData,
}) => {
  const [form, setForm] = useState<AppSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...form,
      minImpressionsForDecision: Math.max(1000, Number(form.minImpressionsForDecision) || 1000),
      minSalesForWinner: Math.max(3, Number(form.minSalesForWinner) || 3),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="text-xs font-mono uppercase tracking-wider text-[#E5BE5C]">
          Configuración Privada del Navegador
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
          Ajustes, API de IA y Copias de Seguridad
        </h1>
      </div>

      <MethodologicalNotice title="Seguridad y Privacidad (Repositorio Público / Datos Privados)">
        Tu API Key y toda tu base de datos se almacenan <strong>únicamente en el localStorage de tu navegador</strong>.
        Nunca se suben a GitHub ni a ningún servidor intermedio. Si cambias de computadora o borras
        los datos del navegador, usa el botón de Exportar/Importar JSON para restaurar tu trabajo.
      </MethodologicalNotice>

      {/* Configuración de API IA */}
      <form onSubmit={handleSave} className="card-surface p-5 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <KeyRound className="w-4 h-4 text-[#E5BE5C]" />
          <h2 className="text-sm font-semibold text-slate-100">
            Configuración de API de Inteligencia Artificial (Opcional)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Proveedor de IA para Módulo 8
            </label>
            <select
              className="input-dark"
              value={form.aiProvider}
              onChange={(e) => {
                const provider = e.target.value as AppSettings['aiProvider'];
                setForm({
                  ...form,
                  aiProvider: provider,
                  aiModel:
                    provider === 'gemini'
                      ? 'gemini-2.0-flash'
                      : provider === 'openai'
                      ? 'gpt-4o-mini'
                      : form.aiModel,
                });
              }}
            >
              <option value="none">Sin API — Solo Motor de Plantillas Estratégicas</option>
              <option value="openai">OpenAI (ChatGPT API)</option>
              <option value="gemini">Google Gemini API</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Modelo</label>
            <input
              type="text"
              className="input-dark font-mono text-xs"
              disabled={form.aiProvider === 'none'}
              placeholder="gpt-4o-mini / gemini-2.0-flash"
              value={form.aiModel}
              onChange={(e) => setForm({ ...form, aiModel: e.target.value })}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Tu API Key Personal (guardada solo en este navegador)
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                disabled={form.aiProvider === 'none'}
                className="input-dark font-mono text-xs pr-10"
                placeholder="Pega aquí tu clave (sk-... o AIza...)"
                value={form.aiApiKey}
                onChange={(e) => setForm({ ...form, aiApiKey: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-200"
                aria-label="Mostrar u ocultar clave"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Umbrales de Campañas */}
        <div className="pt-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E5BE5C]" />
            <h3 className="text-sm font-semibold text-slate-100">
              Reglas de Muestra Mínima (Módulo 9)
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Impresiones mínimas para decidir (mínimo 1,000)
              </label>
              <input
                type="number"
                min={1000}
                className="input-dark font-mono"
                value={form.minImpressionsForDecision}
                onChange={(e) =>
                  setForm({
                    ...form,
                    minImpressionsForDecision: parseInt(e.target.value, 10) || 1000,
                  })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Ventas mínimas para declarar ganador (mínimo 3)
              </label>
              <input
                type="number"
                min={3}
                className="input-dark font-mono"
                value={form.minSalesForWinner}
                onChange={(e) =>
                  setForm({ ...form, minSalesForWinner: parseInt(e.target.value, 10) || 3 })
                }
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedToast ? (
            <span className="text-xs text-emerald-400 font-medium">
              Configuración guardada localmente en tu navegador.
            </span>
          ) : (
            <span />
          )}
          <button type="submit" className="btn-gold text-xs sm:text-sm">
            <Save className="w-4 h-4" /> Guardar Configuración
          </button>
        </div>
      </form>

      {/* Gestión de Datos y Copias de Seguridad */}
      <div className="card-surface p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-100">
          Respaldo Portátil y Gestión de Datos de Demostración
        </h2>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={onExportJson} className="btn-gold text-xs">
            <Download className="w-4 h-4" /> Exportar Copia de Seguridad (.JSON)
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-secondary text-xs"
          >
            <Upload className="w-4 h-4" /> Importar Copia de Seguridad (.JSON)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportJson(f);
              e.target.value = '';
            }}
          />
          <button type="button" onClick={onClearDemoData} className="btn-secondary text-xs">
            <Eraser className="w-4 h-4 text-amber-400" /> Limpiar Datos Demo
          </button>
          <button type="button" onClick={onResetDemoData} className="btn-danger text-xs">
            <RotateCcw className="w-4 h-4" /> Restaurar Ejemplos Iniciales
          </button>
        </div>
      </div>
    </div>
  );
};
