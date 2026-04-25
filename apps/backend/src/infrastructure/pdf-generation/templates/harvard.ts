import { cssReset, escapar, periodo, renderLogros } from './_compartido.js';
import type { ContenidoCV } from '../../../domain/value-objects/ContenidoCV.js';

export function renderHarvard(cv: ContenidoCV): string {
  const dp = cv.datosPersonales;
  const exp = cv.experiencias;
  const edu = cv.educacion;
  const skills = cv.habilidades;

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escapar(dp.nombreCompleto)}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>${cssReset}</style>
</head>
<body>
  <div class="page font-serif text-black p-[60px] flex flex-col">
    <header class="text-center mb-6">
      <h1 class="text-[32px] font-normal uppercase tracking-[0.2em] mb-1">${escapar(dp.nombreCompleto)}</h1>
      <p class="text-[15px] italic text-gray-700">
        ${escapar(dp.email.valor())}${dp.telefono ? ` • ${escapar(dp.telefono)}` : ''}${dp.ubicacion ? ` • ${escapar(dp.ubicacion)}` : ''}
      </p>
    </header>

    ${
      exp.length > 0
        ? `<section class="mb-6">
      <h2 class="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-4 pb-1">Experiencia Profesional</h2>
      ${exp
        .map(
          (e) => `<div class="mb-4">
        <div class="flex justify-between items-baseline mb-1">
          <h3 class="font-bold text-[16px]">${escapar(e.empresa)}</h3>
          <span class="italic text-[15px]">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
        </div>
        <div class="italic text-[14px] mb-2">${escapar(e.puesto)}</div>
        <ul class="list-disc ml-6 space-y-1 text-[14.5px]">${renderLogros(e.logros)}</ul>
      </div>`,
        )
        .join('')}
    </section>`
        : ''
    }

    ${
      edu.length > 0
        ? `<section class="mb-6">
      <h2 class="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-4 pb-1">Educación</h2>
      ${edu
        .map(
          (e) => `<div class="mb-4">
        <div class="flex justify-between items-baseline mb-1">
          <div class="font-bold text-[16px]">${escapar(e.institucion)}</div>
          <span class="italic text-[15px]">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
        </div>
        <div class="italic text-[14px] mb-1">${escapar(e.titulo)}</div>
      </div>`,
        )
        .join('')}
    </section>`
        : ''
    }

    ${
      skills.length > 0
        ? `<section>
      <h2 class="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-3 pb-1">Habilidades Duras</h2>
      <p class="text-[15px] leading-relaxed">
        <span class="font-bold">Competencias: </span>
        ${skills.map((s) => `${escapar(s.nombre)} (${escapar(s.nivel)})`).join(' • ')}
      </p>
    </section>`
        : ''
    }
  </div>
</body>
</html>`;
}
