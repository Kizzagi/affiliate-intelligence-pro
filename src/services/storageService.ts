import { AppSettings, DatabaseState } from '../types';
import { getInitialDemoState } from '../data/demoData';

const DB_STORAGE_KEY = 'affiliate_intelligence_pro_db_v1';
const SETTINGS_STORAGE_KEY = 'affiliate_intelligence_pro_settings_v1';

export interface StorageRepository {
  loadState(): DatabaseState;
  saveState(state: DatabaseState): void;
  exportBackupJson(state: DatabaseState): string;
  importBackupJson(rawJson: string): DatabaseState;
  clearDemoData(current: DatabaseState): DatabaseState;
  resetToDemoData(): DatabaseState;
  loadSettings(): AppSettings;
  saveSettings(settings: AppSettings): void;
}

export const DEFAULT_SETTINGS: AppSettings = {
  aiProvider: 'none',
  aiApiKey: '',
  aiModel: 'gpt-4o-mini',
  minImpressionsForDecision: 1000,
  minSalesForWinner: 3,
};

function isValidDatabaseState(obj: unknown): obj is DatabaseState {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Record<string, unknown>;
  return (
    Array.isArray(candidate.products) &&
    typeof candidate.radars === 'object' &&
    candidate.radars !== null &&
    Array.isArray(candidate.ads) &&
    Array.isArray(candidate.instagramInsights) &&
    Array.isArray(candidate.vocEntries) &&
    Array.isArray(candidate.customerSegments) &&
    Array.isArray(candidate.competitors) &&
    Array.isArray(candidate.funnelSteps) &&
    Array.isArray(candidate.creativeAssets) &&
    Array.isArray(candidate.campaigns)
  );
}

/**
 * Repositorio local desacoplado (localStorage).
 * Diseñado con interfaz limpia para migrar a Supabase/PostgreSQL sin modificar los módulos de UI.
 */
class LocalStorageRepository implements StorageRepository {
  loadState(): DatabaseState {
    try {
      const raw = window.localStorage.getItem(DB_STORAGE_KEY);
      if (!raw) {
        const demo = getInitialDemoState();
        this.saveState(demo);
        return demo;
      }
      const parsed = JSON.parse(raw);
      if (!isValidDatabaseState(parsed)) {
        const demo = getInitialDemoState();
        this.saveState(demo);
        return demo;
      }
      return parsed;
    } catch {
      const demo = getInitialDemoState();
      this.saveState(demo);
      return demo;
    }
  }

  saveState(state: DatabaseState): void {
    try {
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Error guardando datos en localStorage:', err);
    }
  }

  exportBackupJson(state: DatabaseState): string {
    const payload = {
      app: 'Affiliate Intelligence Pro',
      exportedAt: new Date().toISOString(),
      data: state,
    };
    return JSON.stringify(payload, null, 2);
  }

  importBackupJson(rawJson: string): DatabaseState {
    const parsed = JSON.parse(rawJson);
    const candidate = parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
    if (!isValidDatabaseState(candidate)) {
      throw new Error(
        'El archivo JSON no tiene una estructura válida de Affiliate Intelligence Pro.'
      );
    }
    const normalized: DatabaseState = {
      ...candidate,
      version: candidate.version || '1.0.0',
      activeProductId:
        candidate.activeProductId &&
        candidate.products.some((p) => p.id === candidate.activeProductId)
          ? candidate.activeProductId
          : candidate.products[0]?.id ?? null,
    };
    this.saveState(normalized);
    return normalized;
  }

  clearDemoData(current: DatabaseState): DatabaseState {
    const demoProductIds = new Set(
      current.products.filter((p) => p.isDemo).map((p) => p.id)
    );
    const remainingProducts = current.products.filter((p) => !p.isDemo);
    const remainingRadars = { ...current.radars };
    demoProductIds.forEach((id) => {
      delete remainingRadars[id];
    });

    const nextState: DatabaseState = {
      ...current,
      products: remainingProducts,
      activeProductId: remainingProducts[0]?.id ?? null,
      radars: remainingRadars,
      ads: current.ads.filter((item) => !demoProductIds.has(item.productId)),
      instagramInsights: current.instagramInsights.filter(
        (item) => !demoProductIds.has(item.productId)
      ),
      vocEntries: current.vocEntries.filter((item) => !demoProductIds.has(item.productId)),
      customerSegments: current.customerSegments.filter(
        (item) => !demoProductIds.has(item.productId)
      ),
      competitors: current.competitors.filter((item) => !demoProductIds.has(item.productId)),
      funnelSteps: current.funnelSteps.filter((item) => !demoProductIds.has(item.productId)),
      creativeAssets: current.creativeAssets.filter(
        (item) => !demoProductIds.has(item.productId)
      ),
      campaigns: current.campaigns.filter((item) => !demoProductIds.has(item.productId)),
    };

    this.saveState(nextState);
    return nextState;
  }

  resetToDemoData(): DatabaseState {
    const demo = getInitialDemoState();
    this.saveState(demo);
    return demo;
  }

  loadSettings(): AppSettings {
    try {
      const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings(settings: AppSettings): void {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      console.error('Error guardando configuración local:', err);
    }
  }
}

export const storageService: StorageRepository = new LocalStorageRepository();
