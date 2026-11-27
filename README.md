# Affiliate Intelligence Pro

Plataforma web privada (*single-tenant*) de inteligencia comercial, investigación de mercados y optimización de campañas para marketing de afiliados de infoproductos.

Diseñada para ejecutarse directamente desde el navegador del usuario final mediante **GitHub Pages** con **costo operativo $0** y privacidad local total: aunque el código fuente sea público, toda la información comercial y tu clave opcional de IA viven exclusivamente en el navegador de tu computadora.

---

## Características y Módulos Implementados

1. **Panel Principal (Dashboard) & Portafolio de Infoproductos**
   - Selector global de **Infoproducto Activo** en la barra lateral: todos los módulos filtran y trabajan sobre el contexto del producto seleccionado.
   - KPIs en tiempo real: Resultado neto de comisiones, ROAS sobre comisiones vs. ROAS sobre valor total del producto, Score del Radar (0–100) y total de activos investigados.
   - Gráfico interactivo (Recharts) de Inversión vs. Comisiones por campaña.
   - Feed de hallazgos recientes etiquetados por nivel de evidencia.
   - CRUD completo de infoproductos con cálculo automático de comisión estimada en USD y botón para limpiar los 3 ejemplos precargados.

2. **Módulo 1 — Radar de Oportunidades (0–100)**
   - Evaluación ponderada de 8 criterios: Demanda, Calidad de oferta, Claridad de promesa, Comisión, Competencia, Diferenciación, Evidencia disponible y Facilidad de promoción.
   - Gráfico radial, notas justificativas, nivel de evidencia por criterio y advertencia metodológica explícita (la puntuación prioriza, no garantiza ventas).

3. **Módulos 2 y 3 — Inteligencia Publicitaria & Instagram**
   - Registro estructurado de anuncios (Meta Ads Library, Instagram Reels/Carrusel, TikTok, YouTube, Google Ads Transparency) con filtros, búsqueda y **comparador lado a lado** de hasta 3 anuncios.
   - Aviso metodológico permanente: que un anuncio esté activo o tenga interacciones **no demuestra ventas ni rentabilidad**.
   - Sección de **Inteligencia de Instagram** para temas recurrentes, preguntas frecuentes e importación manual o vía **CSV** (compatible con exportaciones manuales de herramientas como ViralFindr, sin scraping no autorizado).

4. **Módulos 4 y 7 — Voz del Cliente (VoC) & Cliente Ideal**
   - Repositorio de citas literales clasificadas por Dolor, Deseo, Miedo, Objeción, Barrera económica/confianza e Intentos anteriores.
   - Constructor de múltiples segmentos de Cliente Ideal con nivel de conciencia, objeciones, mensajes que conectan vs. mensajes que generan rechazo.

5. **Módulos 5 y 6 — Competencia & Ingeniería Inversa de Embudos**
   - Matriz comparativa de competidores (promesa, precio, bonos, garantía, canales, fortalezas y brechas).
   - Mapeador manual de embudos en 8 etapas (`Anuncio` → `Landing Page` → `Lead Magnet` → `Página de Ventas` → `Bonos` → `Checkout` → `Upsells` → `Seguimiento / WhatsApp`) identificando persuasión y puntos de fricción.

6. **Módulo 8 — Laboratorio de Estrategia y Creatividad**
   - Genera ángulos, hooks, guiones Reels/UGC, carruseles, copies de anuncios y secuencias de WhatsApp utilizando los datos reales guardados del producto activo (VoC, Cliente Ideal, Competencia).
   - Toda pieza incluye una **Justificación Estratégica de 7 puntos** y se etiqueta como `[Hipótesis a Validar]`.
   - Funciona al 100% sin API mediante un **Motor de Plantillas Estratégicas Estructuradas**, y soporta conexión directa opcional con OpenAI o Google Gemini pegando tu propia API Key en Ajustes (guardada únicamente en `localStorage`).

7. **Módulo 9 — Control y Optimización de Campañas**
   - Cálculo automático de CTR, CPC, CPL, CPA, Ingresos por Comisiones y Resultado Neto.
   - Separación estricta entre:
     - **ROAS sobre Comisiones de Afiliado** = `Ingresos por Comisiones / Gasto Publicitario`
     - **ROAS sobre Valor Total del Producto** = `(Ventas × Precio Producto) / Gasto Publicitario`
   - Motor de recomendaciones basado en reglas claras (`Escalar con control`, `Mantener prueba`, `Muestra insuficiente`, `Pausar / Cambiar Hook`), bloqueando la declaración de ganadores si la muestra es insuficiente (`< 1,000 impresiones` o `< 3 ventas`).

---

## Principios de Rigor Comercial (Anti-Alucinación)

Todos los formularios y tarjetas distinguen explícitamente entre cuatro niveles de evidencia:
- `[Dato Observado]` — Hecho verificable directo.
- `[Interpretación]` — Lectura analítica propia.
- `[Hipótesis a Validar]` — Supuesto o activo creativo pendiente de prueba con tráfico real.
- `[Resultado Comprobado]` — Métrica validada con muestra estadísticamente suficiente.

---

## Arquitectura y Persistencia Local ($0)

- **Stack:** React 18 + TypeScript + Vite + Tailwind CSS + Lucide Icons + Recharts.
- **Navegación sin 404 en GitHub Pages:** Navegación basada en estado sincronizada con `window.location.hash` (sin `BrowserRouter`) y `base: './'` en `vite.config.ts`.
- **Persistencia desacoplada:** `src/services/storageService.ts` implementa la interfaz `StorageRepository` sobre `localStorage`, lista para migrar a Supabase en el futuro sin reescribir la interfaz de usuario.
- **Respaldo portátil:** Botones de **Exportar e Importar JSON** siempre visibles en la barra lateral y en Ajustes.

---

## Instalación y Uso Local

```bash
# 1. Instalar dependencias
npm install

# 2. Ejecutar servidor de desarrollo
npm run dev

# 3. Compilar para producción (genera /dist)
npm run build
```

---

## Despliegue Automático en GitHub Pages

El proyecto incluye `.github/workflows/deploy.yml` configurado con las acciones oficiales (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`).

Para activarlo en tu repositorio público:
1. Sube el código a la rama `main` de tu repositorio `affiliate-intelligence-pro`.
2. Ve a **Settings → Pages** en GitHub.
3. En **Build and deployment → Source**, selecciona **GitHub Actions**.
4. Cada `push` a `main` compilará y publicará automáticamente la aplicación.

---

## Explicación de Costos

| Componente | Costo | Notas |
| --- | --- | --- |
| Hosting en GitHub Pages | **$0 / mes** | Repositorio público con despliegue automático vía GitHub Actions. |
| Base de datos local (`localStorage` + JSON) | **$0 / mes** | Privada en tu navegador, portable mediante archivos `.json`. |
| Motor Creativo Estructurado (Módulo 8) | **$0 / mes** | Funciona localmente usando tus propios datos de VoC y Cliente Ideal. |
| API de IA (OpenAI / Gemini) — *Opcional* | **Según uso propio** | Solo si decides pegar tu propia API Key en Ajustes. |

---

## Roadmap Sugerido

- [ ] Adaptador opcional de `StorageRepository` para sincronización en la nube con **Supabase** (Auth + PostgreSQL + RLS).
- [ ] Exportación de reportes ejecutivos por infoproducto en formato PDF / Markdown.
- [ ] Importador CSV para métricas de campañas desde Meta Ads Manager.
- [ ] Comparador histórico de iteraciones creativas por ángulo.
