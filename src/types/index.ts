export type EvidenceLevel =
  | 'dato_observado'
  | 'interpretacion'
  | 'hipotesis'
  | 'resultado_comprobado';

export type NavSection =
  | 'dashboard'
  | 'radar'
  | 'ads_instagram'
  | 'voc_avatar'
  | 'competitors_funnels'
  | 'creative_lab'
  | 'campaigns'
  | 'settings';

export type ProductStatus = 'investigando' | 'en_prueba' | 'escalando' | 'pausado';

export interface Infoproduct {
  id: string;
  name: string;
  niche: string;
  producer: string;
  platform: 'Hotmart' | 'Kiwify' | 'ClickBank' | 'Digistore24' | 'Propio' | 'Otra';
  priceUsd: number;
  commissionPercent: number;
  estimatedCommissionUsd: number;
  affiliateLink: string;
  salesPageUrl: string;
  status: ProductStatus;
  promise: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type RadarCriterionKey =
  | 'demanda'
  | 'calidadOferta'
  | 'claridadPromesa'
  | 'comision'
  | 'competencia'
  | 'diferenciacion'
  | 'evidenciaDisponible'
  | 'facilidadPromocion';

export interface RadarCriterionEntry {
  score: number; // 0 - 100
  note: string;
  evidenceLevel: EvidenceLevel;
}

export interface OpportunityRadar {
  productId: string;
  criteria: Record<RadarCriterionKey, RadarCriterionEntry>;
  updatedAt: string;
}

export type AdPlatform =
  | 'Meta Ads Library'
  | 'Instagram Reels/Carrusel'
  | 'TikTok'
  | 'YouTube'
  | 'Google Ads Transparency';

export type AdFormat =
  | 'Video UGC'
  | 'Reel / Short'
  | 'Carrusel'
  | 'Imagen Estática'
  | 'VSL'
  | 'Texto / Search';

export interface AdRecord {
  id: string;
  productId: string;
  platform: AdPlatform;
  advertiser: string;
  url: string;
  hook: string;
  promise: string;
  pain: string;
  desire: string;
  angle: string;
  format: AdFormat;
  cta: string;
  evidenceLevel: EvidenceLevel;
  notes: string;
  observedDate: string;
  createdAt: string;
}

export type InstagramCategory =
  | 'tema_recurrente'
  | 'pregunta_frecuente'
  | 'formato_viral'
  | 'hallazgo_viralfindr';

export interface InstagramInsight {
  id: string;
  productId: string;
  source: 'Manual' | 'ViralFindr CSV' | 'Comentarios IG' | 'Competidor IG';
  category: InstagramCategory;
  title: string;
  content: string;
  accountHandle: string;
  postUrl: string;
  engagementNote: string;
  evidenceLevel: EvidenceLevel;
  createdAt: string;
}

export type VocCategory =
  | 'dolor'
  | 'deseo'
  | 'miedo'
  | 'objecion'
  | 'barrera_economica_confianza'
  | 'intentos_anteriores';

export interface VocEntry {
  id: string;
  productId: string;
  quote: string;
  source: string;
  sourceUrl: string;
  date: string;
  category: VocCategory;
  evidenceLevel: EvidenceLevel;
  notes: string;
  createdAt: string;
}

export type AwarenessLevel =
  | 'Inconsciente'
  | 'Consciente del Problema'
  | 'Consciente de la Solución'
  | 'Consciente del Producto'
  | 'Muy Consciente';

export interface CustomerSegment {
  id: string;
  productId: string;
  name: string;
  awarenessLevel: AwarenessLevel;
  demographics: string;
  mainProblems: string;
  coreDesires: string;
  objections: string;
  connectingMessages: string;
  repellingMessages: string;
  evidenceLevel: EvidenceLevel;
  createdAt: string;
}

export interface Competitor {
  id: string;
  productId: string;
  name: string;
  url: string;
  promise: string;
  priceUsd: number;
  bonuses: string;
  guarantee: string;
  channels: string;
  strengths: string;
  weaknesses: string;
  evidenceLevel: EvidenceLevel;
  createdAt: string;
}

export type FunnelStage =
  | 'Anuncio'
  | 'Landing Page'
  | 'Lead Magnet'
  | 'Página de Ventas'
  | 'Bonos'
  | 'Checkout'
  | 'Upsells'
  | 'Seguimiento / WhatsApp';

export interface FunnelStep {
  id: string;
  productId: string;
  competitorName: string;
  stage: FunnelStage;
  order: number;
  url: string;
  summary: string;
  persuasionElements: string;
  frictionPoints: string;
  evidenceLevel: EvidenceLevel;
  createdAt: string;
}

export type CreativeAssetType =
  | 'Ángulo'
  | 'Hook'
  | 'Guión Reel / UGC'
  | 'Carrusel'
  | 'Copy Anuncio'
  | 'Secuencia WhatsApp';

export interface StrategicJustification {
  buyer: string;
  problem: string;
  desire: string;
  angle: string;
  promise: string;
  connectionReason: string;
  hypothesisToValidate: string;
}

export interface CreativeAsset {
  id: string;
  productId: string;
  type: CreativeAssetType;
  title: string;
  content: string;
  generatedBy: 'motor_estructurado' | 'ia_api';
  evidenceLevel: EvidenceLevel;
  justification: StrategicJustification;
  createdAt: string;
}

export interface CampaignRecord {
  id: string;
  productId: string;
  name: string;
  platform: 'Meta Ads' | 'TikTok Ads' | 'Google Ads' | 'YouTube Ads' | 'Orgánico / Reels';
  adCreativeRef: string;
  startDate: string;
  status: 'activa' | 'pausada' | 'finalizada';
  spendUsd: number;
  impressions: number;
  reach: number;
  clicks: number;
  leads: number;
  sales: number;
  commissionPerSaleUsd: number;
  productPriceUsd: number;
  notes: string;
  createdAt: string;
}

export interface AppSettings {
  aiProvider: 'none' | 'openai' | 'gemini';
  aiApiKey: string;
  aiModel: string;
  minImpressionsForDecision: number;
  minSalesForWinner: number;
}

export interface DatabaseState {
  version: string;
  activeProductId: string | null;
  products: Infoproduct[];
  radars: Record<string, OpportunityRadar>;
  ads: AdRecord[];
  instagramInsights: InstagramInsight[];
  vocEntries: VocEntry[];
  customerSegments: CustomerSegment[];
  competitors: Competitor[];
  funnelSteps: FunnelStep[];
  creativeAssets: CreativeAsset[];
  campaigns: CampaignRecord[];
}
