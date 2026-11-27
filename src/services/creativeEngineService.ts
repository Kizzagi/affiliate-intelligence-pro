import {
  AppSettings,
  Competitor,
  CreativeAsset,
  CreativeAssetType,
  CustomerSegment,
  Infoproduct,
  StrategicJustification,
  VocEntry,
} from '../types';
import { generateId } from '../utils/calculations';

export interface GenerationContext {
  product: Infoproduct;
  assetType: CreativeAssetType;
  segment?: CustomerSegment;
  vocEntries: VocEntry[];
  competitors: Competitor[];
  customAngleNote?: string;
}

export interface GeneratedDraft {
  title: string;
  content: string;
  generatedBy: 'motor_estructurado' | 'ia_api';
  justification: StrategicJustification;
}

/**
 * Motor de Plantillas Estratégicas Estructuradas (100% local, determinístico, sin simular IA).
 * Construye activos comerciales reutilizando los datos reales de VoC, Cliente Ideal y Competencia.
 */
export function generateStructuredCreative(ctx: GenerationContext): GeneratedDraft {
  const { product, assetType, segment, vocEntries, competitors, customAngleNote } = ctx;

  const painVoc =
    vocEntries.find((v) => v.category === 'dolor') ??
    vocEntries.find((v) => v.category === 'miedo') ??
    vocEntries[0];
  const objectionVoc =
    vocEntries.find((v) => v.category === 'objecion') ??
    vocEntries.find((v) => v.category === 'barrera_economica_confianza');
  const firstComp = competitors[0];

  const buyer = segment
    ? `${segment.name} (${segment.awarenessLevel})`
    : `Comprador interesado en ${product.niche}`;
  const problem =
    segment?.mainProblems ||
    painVoc?.quote ||
    `Falta de un sistema claro y práctico dentro de ${product.niche}.`;
  const desire =
    segment?.coreDesires ||
    product.promise ||
    `Lograr resultados concretos y medibles con ${product.name}.`;
  const angle =
    customAngleNote?.trim() ||
    (firstComp?.weaknesses
      ? `Contraste frente a la brecha competitiva: ${firstComp.weaknesses}`
      : `Enfoque práctico y sin fricción para resolver: ${problem.slice(0, 90)}`);
  const promise = product.promise || `Dominar un método estructurado con ${product.name}.`;
  const literalQuote = painVoc ? `"${painVoc.quote}"` : 'lenguaje directo del nicho';
  const objectionText =
    objectionVoc?.quote || segment?.objections || 'desconfianza hacia métodos genéricos o teóricos';

  let title = `${assetType} — ${product.name}`;
  let content = '';

  switch (assetType) {
    case 'Ángulo':
      title = `Ángulo Estratégico: ${angle.slice(0, 60)}`;
      content = [
        `TESIS CENTRAL DEL ÁNGULO:`,
        `${angle}`,
        ``,
        `DOLOR LITERAL DETECTADO (VoC):`,
        `${literalQuote}`,
        ``,
        `DIFERENCIACIÓN FRENTE A ALTERNATIVAS:`,
        firstComp
          ? `Mientras ofertas como "${firstComp.name}" ($${firstComp.priceUsd}) presentan la brecha de "${firstComp.weaknesses || 'enfoque genérico'}", ${product.name} ataca el problema con una promesa acotada: ${promise}`
          : `${product.name} enfoca la solución directamente en: ${promise}`,
        ``,
        `OBJECIÓN PRINCIPAL A NEUTRALIZAR:`,
        `${objectionText}`,
      ].join('\n');
      break;

    case 'Hook':
      title = `Pack de 3 Hooks — ${segment ? segment.name : product.niche}`;
      content = [
        `HOOK 1 (Identificación literal VoC):`,
        `Si alguna vez pensaste ${literalQuote}, el problema no es tu falta de esfuerzo: es el orden en que lo estás intentando.`,
        ``,
        `HOOK 2 (Contraste contra intentos anteriores):`,
        `La mayoría abandona en ${product.niche} porque sigue métodos demasiado teóricos. Así es como funciona un enfoque paso a paso.`,
        ``,
        `HOOK 3 (Objeción directa):`,
        `Antes de invertir en otro programa de ${product.niche}, revisa si realmente resuelve esta objeción: "${objectionText.slice(0, 110)}".`,
      ].join('\n');
      break;

    case 'Guión Reel / UGC':
      title = `Guión UGC (45s) — ${angle.slice(0, 50)}`;
      content = [
        `[0-3s • HOOK VISUAL Y VERBAL]:`,
        `(Cámara frontal natural, subtítulos grandes)`,
        `"${painVoc ? painVoc.quote.slice(0, 115) : `¿Por qué cuesta tanto avanzar en ${product.niche}?`}"`,
        ``,
        `[3-15s • AGITACIÓN DEL PROBLEMA]:`,
        `Cuando enfrentas ${problem.slice(0, 140)}, es normal sentir frustración y pensar que necesitas más teoría. Pero el cuello de botella suele ser la falta de un sistema aplicable.`,
        ``,
        `[15-35s • MECANISMO Y PROMESA]:`,
        `Por eso vale la pena revisar el enfoque de ${product.name}: ${promise}. ${
          segment?.connectingMessages ? `Puntos clave a enfatizar: ${segment.connectingMessages}.` : ''
        }`,
        ``,
        `[35-45s • CTA]:`,
        `Revisa el enlace para ver el detalle completo, el temario y la garantía antes de decidir si encaja con tu momento actual.`,
      ].join('\n');
      break;

    case 'Carrusel':
      title = `Estructura Carrusel (6 Slides) — ${product.name}`;
      content = [
        `SLIDE 1 (Portada / Hook): ${
          painVoc ? painVoc.quote.slice(0, 95) : `El error silencioso en ${product.niche}`
        }`,
        `SLIDE 2 (El diagnóstico): Por qué ocurre -> ${problem.slice(0, 140)}`,
        `SLIDE 3 (Lo que NO funciona): ${
          segment?.repellingMessages || 'Promesas exageradas y métodos complejos imposibles de sostener.'
        }`,
        `SLIDE 4 (El cambio de enfoque): ${angle}`,
        `SLIDE 5 (Resultado buscado + neutralización de objeción): ${desire.slice(0, 120)} | Objeción resuelta: ${objectionText.slice(0, 100)}`,
        `SLIDE 6 (CTA): Guarda este carrusel y revisa el enlace en la bio para conocer la propuesta completa de ${product.name}.`,
      ].join('\n\n');
      break;

    case 'Copy Anuncio':
      title = `Copy Anuncio Directo — ${product.name}`;
      content = [
        `TITULAR: ${promise.slice(0, 85)}`,
        ``,
        `TEXTO PRINCIPAL:`,
        `${painVoc ? `"${painVoc.quote}"` : `¿Estancado intentando resolver ${problem.slice(0, 100)}?`}`,
        ``,
        `Si te identificas con esta situación, probablemente ya probaste contenido suelto sin lograr consistencia.`,
        ``,
        `${product.name} está estructurado específicamente para ${buyer}, enfocándose en:`,
        `• Resolver de raíz: ${problem.slice(0, 110)}`,
        `• Avanzar hacia: ${desire.slice(0, 110)}`,
        `• Evitar el error habitual: ${segment?.repellingMessages || 'promesas vacías sin plan de ejecución'}`,
        ``,
        `Haz clic en "Más información" para revisar la página oficial, los entregables y la garantía vigente.`,
      ].join('\n');
      break;

    case 'Secuencia WhatsApp':
      title = `Secuencia WhatsApp (3 Mensajes) — ${product.name}`;
      content = [
        `MENSAJE 1 (Día 0 — Entrega de valor y diagnóstico):`,
        `Hola [Nombre], gracias por escribir. Vi que te interesa ${product.name}. Antes de pasarte el enlace, cuéntame rápido: hoy tu principal bloqueo es "${problem.slice(0, 100)}" o algo distinto?`,
        ``,
        `MENSAJE 2 (Día 1 — Resolución de objeción principal):`,
        `Te comparto algo que casi todos preguntan antes de entrar: "${objectionText.slice(0, 110)}". Justamente por eso el programa incluye una ruta práctica enfocada en: ${promise}.`,
        ``,
        `MENSAJE 3 (Día 2 — Cierre sin presión):`,
        `Hola [Nombre], te dejo por aquí el enlace oficial con los detalles y garantía de ${product.name} (${product.affiliateLink || '[TU ENLACE DE AFILIADO]'}). Si tienes cualquier duda puntual sobre el contenido, escríbeme y la revisamos.`,
      ].join('\n');
      break;
  }

  return {
    title,
    content,
    generatedBy: 'motor_estructurado',
    justification: {
      buyer,
      problem,
      desire,
      angle,
      promise,
      connectionReason: `Construido con evidencia registrada del producto activo (${
        painVoc ? `cita VoC de ${painVoc.source}` : 'promesa y contexto del nicho'
      }${segment ? ` + perfil "${segment.name}"` : ''}).`,
      hypothesisToValidate: `Validar en campaña controlada (>= 1,000 impresiones) si este ${assetType.toLowerCase()} logra CTR superior al 1.5% y genera clics calificados hacia la oferta.`,
    },
  };
}

/**
 * Llamada real opcional a OpenAI o Google Gemini usando únicamente la API Key local del usuario.
 */
export async function generateWithAiApi(
  ctx: GenerationContext,
  settings: AppSettings
): Promise<GeneratedDraft> {
  if (!settings.aiApiKey.trim() || settings.aiProvider === 'none') {
    throw new Error('No hay una API Key configurada en Ajustes.');
  }

  const prompt = `Eres un estratega senior de marketing de respuesta directa para afiliados de infoproductos. Responde ESTRICTAMENTE en JSON válido en español, sin bloques markdown, con este esquema exacto:
{
  "title": "string",
  "content": "string",
  "justification": {
    "buyer": "string",
    "problem": "string",
    "desire": "string",
    "angle": "string",
    "promise": "string",
    "connectionReason": "string",
    "hypothesisToValidate": "string"
  }
}

Reglas estrictas:
- No inventes resultados comprobados ni garantías de ventas.
- Usa solo el contexto real proporcionado.
- Tipo de pieza solicitada: ${ctx.assetType}
- Infoproducto: ${ctx.product.name} | Nicho: ${ctx.product.niche} | Precio: $${ctx.product.priceUsd} | Promesa: ${ctx.product.promise}
- Segmento Cliente Ideal: ${ctx.segment ? JSON.stringify(ctx.segment) : 'No especificado'}
- Citas VoC reales: ${JSON.stringify(ctx.vocEntries.slice(0, 6).map((v) => ({ categoria: v.category, cita: v.quote })))}
- Competidores: ${JSON.stringify(ctx.competitors.slice(0, 3).map((c) => ({ nombre: c.name, precio: c.priceUsd, debilidades: c.weaknesses })))}
- Enfoque adicional del usuario: ${ctx.customAngleNote || 'Ninguno'}`;

  let rawText = '';

  if (settings.aiProvider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.aiApiKey.trim()}`,
      },
      body: JSON.stringify({
        model: settings.aiModel || 'gpt-4o-mini',
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'Estratega comercial B2B/afiliados. Respondes únicamente JSON válido.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Error OpenAI (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    rawText = data.choices?.[0]?.message?.content ?? '';
  } else if (settings.aiProvider === 'gemini') {
    const model = settings.aiModel || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(settings.aiApiKey.trim())}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Error Gemini (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }

  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  const parsed = JSON.parse(cleaned);

  return {
    title: parsed.title || `${ctx.assetType} — ${ctx.product.name}`,
    content: parsed.content || '',
    generatedBy: 'ia_api',
    justification: {
      buyer: parsed.justification?.buyer || '',
      problem: parsed.justification?.problem || '',
      desire: parsed.justification?.desire || '',
      angle: parsed.justification?.angle || '',
      promise: parsed.justification?.promise || '',
      connectionReason: parsed.justification?.connectionReason || '',
      hypothesisToValidate: parsed.justification?.hypothesisToValidate || '',
    },
  };
}

export function buildCreativeAssetRecord(
  productId: string,
  assetType: CreativeAssetType,
  draft: GeneratedDraft
): CreativeAsset {
  return {
    id: generateId('cre'),
    productId,
    type: assetType,
    title: draft.title,
    content: draft.content,
    generatedBy: draft.generatedBy,
    evidenceLevel: 'hipotesis',
    justification: draft.justification,
    createdAt: new Date().toISOString(),
  };
}
