// Genera studio/semilla.ndjson con negocio.json y la portada especial de Historias Escondidas.
// Para cargarlo en Sanity:  cd studio && npx sanity dataset import semilla.ndjson production --replace
import { readFileSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const d = JSON.parse(readFileSync(new URL('../web/src/data/negocio.json', import.meta.url)));
const docs = [];
const unico = (tipo, campos) => docs.push({ _id: tipo, _type: tipo, ...campos });
const landingCopyRural = JSON.parse(readFileSync(new URL('../studio/imports/landingCopyRural.json', import.meta.url)));
docs.push(landingCopyRural);

unico('negocio', d.negocio);
const { imagen, ...portada } = d.portada; // la imagen de ejemplo es un SVG local: se sube desde el panel
unico('portada', portada);
unico('sobre', d.sobre);
if (d.resenas) {
  const { perfiles = [], lista = [], ...restoResenas } = d.resenas;
  unico('resenas', {
    ...restoResenas,
    perfiles: perfiles.map((p) => ({ _type: 'perfilResenas', _key: randomUUID().slice(0, 12), ...p })),
    lista: lista.map((r) => ({ _type: 'resenaItem', _key: randomUUID().slice(0, 12), ...r })),
  });
}
unico('contacto', d.contacto);
unico('newsletter', d.newsletter);
unico('consultaWhatsapp', d.consultaWhatsapp);
unico('reservas', d.reservas);
const { imagenCompartir, ...buscadores } = d.buscadores;
unico('buscadores', buscadores);
unico('legal', d.legal);
unico('catalogoAjustes', { mostrar: d.catalogo.mostrar, titulo: d.catalogo.titulo, introduccion: d.catalogo.introduccion, textoBoton: d.catalogo.textoBoton, tienda: d.catalogo.tienda, textoBotonPago: d.catalogo.textoBotonPago });
unico('blogAjustes', { mostrar: d.blog.mostrar, titulo: d.blog.titulo, introduccion: d.blog.introduccion, comentarios: d.blog.comentarios, cusdisId: d.blog.cusdisId });
if (d.enlaces) {
  const { imagen, alt, botones = [], ...restoEnlaces } = d.enlaces;
  unico('enlaces', {
    ...restoEnlaces,
    botones: botones.map((b) => ({ _type: 'botonEnlace', _key: randomUUID().slice(0, 12), ...b })),
  });
}

d.servicios.forEach((s, i) => docs.push({ _id: `servicio-${i + 1}`, _type: 'servicio', ...s }));
d.preguntas.forEach((p, i) => docs.push({ _id: `pregunta-${i + 1}`, _type: 'pregunta', orden: i + 1, ...p }));
const parrafoSanity = (t) => ({
  _type: 'block', _key: randomUUID().slice(0, 12), style: 'normal', markDefs: [],
  children: [{ _type: 'span', _key: randomUUID().slice(0, 12), text: t, marks: [] }],
});
const textoSanity = (valor) => (Array.isArray(valor) ? valor : [valor])
  .filter((t) => typeof t === 'string' && t.trim())
  .map(parrafoSanity);
const landingHistoriasSanity = (landing) => ({
  _type: 'landingHistorias',
  videoUrl: landing.videoUrl,
  tituloHero: landing.tituloHero,
  textoHero: textoSanity(landing.textoHero),
  tituloEjemplos: landing.tituloEjemplos,
  // Las imágenes locales no se pueden importar como assets de Sanity; se suben desde Studio.
  ejemplos: (landing.ejemplos ?? []).map(({ texto }) => ({
    _type: 'ejemploHistoria', _key: randomUUID().slice(0, 12), texto: textoSanity(texto),
  })),
  tituloProceso: landing.tituloProceso,
  pasos: (landing.pasos ?? []).map(({ titulo, texto }) => ({
    _type: 'pasoHistoria', _key: randomUUID().slice(0, 12), titulo, texto: textoSanity(texto),
  })),
  tituloAudiencias: landing.tituloAudiencias,
  audiencias: (landing.audiencias ?? []).map(({ titulo, texto }) => ({
    _type: 'tipoOrganizacion', _key: randomUUID().slice(0, 12), titulo, texto: textoSanity(texto),
  })),
  tituloCta: landing.tituloCta,
  textoCta: textoSanity(landing.textoCta),
  botonCta: landing.botonCta,
  tituloExito: landing.tituloExito,
  textoExito: textoSanity(landing.textoExito),
  tituloFracaso: landing.tituloFracaso,
  textoFracaso: textoSanity(landing.textoFracaso),
});
d.catalogo.categorias.forEach((c) => {
  const { slug, imagen, alt, ...resto } = c; // las imágenes de ejemplo se suben desde el panel
  docs.push({ _id: `categoria-${slug}`, _type: 'categoria', ...resto, slug: { _type: 'slug', current: slug } });
});
d.catalogo.productos.forEach((p) => {
  const { slug, imagen, alt, categoria, creado, descripcion, precio, ...resto } = p;
  docs.push({
    _id: `producto-${slug}`, _type: 'producto', ...resto,
    ...(precio != null && { precio }),
    slug: { _type: 'slug', current: slug },
    categoria: { _type: 'reference', _ref: `categoria-${categoria}` },
    descripcion: descripcion.map(parrafoSanity),
  });
});
d.blog.entradas.forEach((e) => {
  const { slug, imagen, alt, galeria, cuerpo, faqs, ...resto } = e;
  docs.push({
    _id: `entrada-${slug}`,
    _type: 'entrada',
    ...resto,
    slug: { _type: 'slug', current: slug },
    faqs: faqs.map((f) => ({ _type: 'faq', _key: randomUUID().slice(0, 12), ...f })),
    cuerpo: cuerpo.map((t) => ({
      _type: 'block', _key: randomUUID().slice(0, 12), style: 'normal', markDefs: [],
      children: [{ _type: 'span', _key: randomUUID().slice(0, 12), text: t, marks: [] }],
    })),
  });
});
(d.paginas ?? []).forEach((p) => {
  const { slug, imagen, alt, cuerpo, faqs = [], landingHistorias, ...resto } = p;
  docs.push({
    _id: `pagina-${slug}`,
    _type: 'pagina',
    ...resto,
    ...(landingHistorias && { landingHistorias: landingHistoriasSanity(landingHistorias) }),
    slug: { _type: 'slug', current: slug },
    faqs: faqs.map((f) => ({ _type: 'faqPagina', _key: randomUUID().slice(0, 12), ...f })),
    cuerpo: cuerpo.map(parrafoSanity),
  });
});

writeFileSync(new URL('../studio/semilla.ndjson', import.meta.url), docs.map((x) => JSON.stringify(x)).join('\n') + '\n');
console.log(`studio/semilla.ndjson: ${docs.length} documentos`);
