import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';

function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function periodo(inicio: Date, fin: Date | null): string {
  const f = (d: Date) => `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  return `${f(inicio)} – ${fin ? f(fin) : 'actual'}`;
}

export function renderizarHTML(cv: ContenidoCV): string {
  const dp = cv.datosPersonales;
  const contacto = [dp.email.valor(), dp.telefono, dp.ubicacion]
    .filter((v): v is string => Boolean(v))
    .map(escapar)
    .join(' · ');

  const experiencias = cv.experiencias
    .map(
      (e) => `
      <article class="item">
        <header><strong>${escapar(e.puesto)}</strong> — ${escapar(e.empresa)}
          <span class="periodo">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
        </header>
        <ul>${e.logros.map((l) => `<li>${escapar(l)}</li>`).join('')}</ul>
      </article>`,
    )
    .join('');

  const educacion = cv.educacion
    .map(
      (e) => `
      <article class="item">
        <header><strong>${escapar(e.titulo)}</strong> — ${escapar(e.institucion)}
          <span class="periodo">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
        </header>
      </article>`,
    )
    .join('');

  const habilidades = cv.habilidades
    .map((h) => `<li>${escapar(h.nombre)} (${escapar(h.nivel)})</li>`)
    .join('');

  const idiomas = cv.idiomas
    .map((i) => `<li>${escapar(i.nombre)} (${escapar(i.nivel)})</li>`)
    .join('');

  const certificaciones = cv.certificaciones
    .map(
      (c) => `<li>${escapar(c.nombre)} — ${escapar(c.emisor)} (${c.fecha.getUTCFullYear()})</li>`,
    )
    .join('');

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${escapar(dp.nombreCompleto)}</title>
<style>
  body { font-family: 'Helvetica', Arial, sans-serif; color: #1f2937; font-size: 11pt; line-height: 1.4; }
  h1 { margin: 0 0 4px; font-size: 22pt; }
  h2 { margin: 18px 0 6px; font-size: 13pt; border-bottom: 1px solid #d1d5db; padding-bottom: 2px; }
  .contacto { color: #6b7280; margin-bottom: 16px; }
  .item { margin-bottom: 10px; }
  .periodo { float: right; color: #6b7280; font-weight: normal; }
  ul { margin: 4px 0 0 18px; padding: 0; }
  li { margin: 2px 0; }
</style>
</head>
<body>
  <h1>${escapar(dp.nombreCompleto)}</h1>
  <div class="contacto">${contacto}</div>
  ${cv.experiencias.length > 0 ? `<h2>Experiencia</h2>${experiencias}` : ''}
  ${cv.educacion.length > 0 ? `<h2>Educación</h2>${educacion}` : ''}
  ${cv.habilidades.length > 0 ? `<h2>Habilidades</h2><ul>${habilidades}</ul>` : ''}
  ${cv.idiomas.length > 0 ? `<h2>Idiomas</h2><ul>${idiomas}</ul>` : ''}
  ${cv.certificaciones.length > 0 ? `<h2>Certificaciones</h2><ul>${certificaciones}</ul>` : ''}
</body>
</html>`;
}
