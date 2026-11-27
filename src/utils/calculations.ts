import {
  AppSettings,
  CampaignRecord,
  OpportunityRadar,
  RadarCriterionKey,
} from '../types';

export interface RadarCriterionMeta {
  key: RadarCriterionKey;
  label: string;
  weight: number; // Suma total = 1.0
  description: string;
}

export const RADAR_CRITERIA_META: RadarCriterionMeta[] = [
  {
    key: 'demanda',
    label: 'Demanda Comprobada',
    weight: 0.16,
    description: 'Búsquedas activas, conversaciones recurrentes y urgencia real del problema.',
  },
  {
    key: 'calidadOferta',
    label: 'Calidad de la Oferta',
    weight: 0.14,
    description: 'Entregables, estructura, soporte, garantía y percepción de valor.',
  },
  {
    key: 'claridadPromesa',
    label: 'Claridad de Promesa',
    weight: 0.12,
    description: 'Promesa específica, creíble y fácil de comunicar en anuncios.',
  },
  {
    key: 'comision',
    label: 'Margen y Comisión (USD)',
    weight: 0.15,
    description: 'Comisión neta suficiente para absorber costo por adquisición (CPA).',
  },
  {
    key: 'competencia',
    label: 'Nivel de Competencia',
    weight: 0.10,
    description: 'Menor saturación o espacio disponible para entrar con ángulos frescos (100 = poca saturación).',
  },
  {
    key: 'diferenciacion',
    label: 'Diferenciación / Mecanismo',
    weight: 0.11,
    description: 'Ángulo único o mecanismo que evita competir únicamente por precio.',
  },
  {
    key: 'evidenciaDisponible',
    label: 'Evidencia Disponible',
    weight: 0.11,
    description: 'Reseñas reales, casos documentados y pruebas verificables del producto.',
  },
  {
    key: 'facilidadPromocion',
    label: 'Facilidad de Promoción',
    weight: 0.11,
    description: 'Cumplimiento con políticas de anuncios, página de ventas y activos disponibles.',
  },
];

export interface RadarEvaluation {
  totalScore: number;
  verdict: string;
  verdictTone: 'emerald' | 'gold' | 'amber' | 'red';
  breakdown: {
    key: RadarCriterionKey;
    label: string;
    score: number;
    weightPercent: number;
    weightedPoints: number;
  }[];
}

export function evaluateRadar(radar?: OpportunityRadar): RadarEvaluation {
  if (!radar) {
    return {
      totalScore: 0,
      verdict: 'Sin evaluar',
      verdictTone: 'amber',
      breakdown: RADAR_CRITERIA_META.map((m) => ({
        key: m.key,
        label: m.label,
        score: 0,
        weightPercent: Math.round(m.weight * 100),
        weightedPoints: 0,
      })),
    };
  }

  let total = 0;
  const breakdown = RADAR_CRITERIA_META.map((meta) => {
    const score = radar.criteria[meta.key]?.score ?? 0;
    const weightedPoints = Number((score * meta.weight).toFixed(1));
    total += score * meta.weight;
    return {
      key: meta.key,
      label: meta.label,
      score,
      weightPercent: Math.round(meta.weight * 100),
      weightedPoints,
    };
  });

  const rounded = Math.round(total);
  let verdict = 'Descartar o re-investigar';
  let verdictTone: RadarEvaluation['verdictTone'] = 'red';

  if (rounded >= 80) {
    verdict = 'Alta prioridad para prueba controlada';
    verdictTone = 'emerald';
  } else if (rounded >= 65) {
    verdict = 'Viable con hipótesis y ángulo diferenciado';
    verdictTone = 'gold';
  } else if (rounded >= 50) {
    verdict = 'Riesgo moderado — validar oferta antes de invertir';
    verdictTone = 'amber';
  }

  return {
    totalScore: rounded,
    verdict,
    verdictTone,
    breakdown,
  };
}

export interface CampaignMetrics {
  ctrPercent: number;
  cpcUsd: number;
  cplUsd: number;
  cpaUsd: number;
  commissionRevenueUsd: number;
  totalProductRevenueUsd: number;
  roasCommission: number;
  roasProduct: number;
  netResultUsd: number;
  hasSufficientSample: boolean;
  recommendation: {
    label: 'Escalar con control' | 'Mantener prueba' | 'Muestra insuficiente' | 'Pausar / Cambiar Hook';
    tone: 'emerald' | 'blue' | 'amber' | 'red';
    reason: string;
  };
}

export function calculateCampaignMetrics(
  c: CampaignRecord,
  settings: Pick<AppSettings, 'minImpressionsForDecision' | 'minSalesForWinner'>
): CampaignMetrics {
  const ctrPercent = c.impressions > 0 ? (c.clicks / c.impressions) * 100 : 0;
  const cpcUsd = c.clicks > 0 ? c.spendUsd / c.clicks : 0;
  const cplUsd = c.leads > 0 ? c.spendUsd / c.leads : 0;
  const cpaUsd = c.sales > 0 ? c.spendUsd / c.sales : 0;

  const commissionRevenueUsd = c.sales * c.commissionPerSaleUsd;
  const totalProductRevenueUsd = c.sales * c.productPriceUsd;

  const roasCommission = c.spendUsd > 0 ? commissionRevenueUsd / c.spendUsd : 0;
  const roasProduct = c.spendUsd > 0 ? totalProductRevenueUsd / c.spendUsd : 0;
  const netResultUsd = commissionRevenueUsd - c.spendUsd;

  const minImp = Math.max(1000, settings.minImpressionsForDecision || 1000);
  const minSales = Math.max(3, settings.minSalesForWinner || 3);
  const hasSufficientSample = c.impressions >= minImp && c.sales >= minSales;

  let recommendation: CampaignMetrics['recommendation'];

  if (c.impressions < minImp) {
    recommendation = {
      label: 'Muestra insuficiente',
      tone: 'amber',
      reason: `Tiene ${c.impressions.toLocaleString('es-ES')} impresiones (< ${minImp.toLocaleString('es-ES')}). No declarar ganador ni pausar prematuramente.`,
    };
  } else if (c.sales === 0 && (ctrPercent < 1.0 || c.spendUsd >= c.commissionPerSaleUsd * 0.8)) {
    recommendation = {
      label: 'Pausar / Cambiar Hook',
      tone: 'red',
      reason: `Sin ventas tras ${c.impressions.toLocaleString('es-ES')} impresiones (CTR ${ctrPercent.toFixed(2)}%). Replantear hook, ángulo o página puente.`,
    };
  } else if (hasSufficientSample && roasCommission >= 1.5) {
    recommendation = {
      label: 'Escalar con control',
      tone: 'emerald',
      reason: `Muestra válida (${c.sales} ventas, ${c.impressions.toLocaleString('es-ES')} imp.) con ROAS sobre comisiones de ${roasCommission.toFixed(2)}x.`,
    };
  } else if (c.sales < minSales) {
    recommendation = {
      label: 'Muestra insuficiente',
      tone: 'amber',
      reason: `Solo registra ${c.sales} venta(s) (< ${minSales} mínimas). Mantener observación sin declarar anuncio ganador.`,
    };
  } else if (roasCommission >= 1.0 && roasCommission < 1.5) {
    recommendation = {
      label: 'Mantener prueba',
      tone: 'blue',
      reason: `ROAS sobre comisiones en equilibrio (${roasCommission.toFixed(2)}x). Optimizar creatividad o seguimiento antes de escalar.`,
    };
  } else {
    recommendation = {
      label: 'Pausar / Cambiar Hook',
      tone: 'red',
      reason: `ROAS sobre comisiones negativo (${roasCommission.toFixed(2)}x) con muestra suficiente. Iterar ángulo y oferta.`,
    };
  }

  return {
    ctrPercent,
    cpcUsd,
    cplUsd,
    cpaUsd,
    commissionRevenueUsd,
    totalProductRevenueUsd,
    roasCommission,
    roasProduct,
    netResultUsd,
    hasSufficientSample,
    recommendation,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Parser CSV simple (soporta campos entre comillas) para importar hallazgos manuales o exportaciones de ViralFindr.
 */
export function parseSimpleCsv(text: string): Record<string, string>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if ((ch === ',' || ch === ';') && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase().trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = splitLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? '';
    });
    rows.push(row);
  }
  return rows;
}
