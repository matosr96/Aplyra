import { cssReset, escapar, periodo, renderLogros } from './_compartido.js';
import type { ContenidoCV } from '../../../domain/value-objects/ContenidoCV.js';

export function renderClasica(cv: ContenidoCV): string {
  const dp = cv.datosPersonales;
  const exp = cv.experiencias;
  const edu = cv.educacion;
  const skills = cv.habilidades;
  const contactoStr = [dp.email.valor(), dp.telefono, dp.ubicacion]
    .filter((v): v is string => Boolean(v))
    .map(escapar)
    .join(' · ');

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escapar(dp.nombreCompleto)}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>${cssReset}</style>
</head>
<body class="bg-white">
  <div class="page font-sans text-gray-800 bg-white p-[50px] flex flex-col">
    <h1 class="text-[34px] font-bold mb-1 text-gray-900 tracking-tight">${escapar(dp.nombreCompleto)}</h1>
    <div class="text-[14px] text-gray-500 mb-6 font-medium">${contactoStr}</div>

    ${
      exp.length > 0
        ? `<div class="mb-6">
      <h2 class="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-[#2563eb]">Experiencia</h2>
      ${exp
        .map(
          (e) => `<div class="mb-4">
        <div class="mb-1 flex justify-between items-baseline">
          <div class="font-bold text-[15.5px] text-gray-900">${escapar(e.puesto)} <span class="font-normal text-gray-500">— ${escapar(e.empresa)}</span></div>
          <span class="text-[13px] text-gray-400">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
        </div>
        <ul class="list-disc ml-5 space-y-1 mt-2 text-[14.5px] text-gray-600 leading-relaxed">${renderLogros(e.logros)}</ul>
      </div>`,
        )
        .join('')}
    </div>`
        : ''
    }

    ${
      edu.length > 0
        ? `<div class="mb-6">
      <h2 class="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-[#2563eb]">Educación</h2>
      ${edu
        .map(
          (e) => `<div class="mb-4">
        <div class="mb-1 flex justify-between items-baseline">
          <div class="font-bold text-[15.5px] text-gray-900">${escapar(e.titulo)}</div>
          <span class="text-[13px] text-gray-400">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
        </div>
        <div class="text-[14.5px] text-gray-600 mt-0.5">${escapar(e.institucion)}</div>
      </div>`,
        )
        .join('')}
    </div>`
        : ''
    }

    ${
      skills.length > 0
        ? `<div>
      <h2 class="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-[#2563eb]">Habilidades</h2>
      <ul class="flex flex-wrap gap-2 text-[14.5px]">
        ${skills
          .map(
            (s) =>
              `<li class="px-3 py-1 rounded bg-gray-50 border border-gray-200 text-gray-700 font-medium">${escapar(s.nombre)} <span class="text-gray-400 ml-1 text-xs uppercase">${escapar(s.nivel)}</span></li>`,
          )
          .join('')}
      </ul>
    </div>`
        : ''
    }
  </div>
</body>
</html>`;
}
