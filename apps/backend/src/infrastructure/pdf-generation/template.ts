import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';
import type { Plantilla } from '../../domain/value-objects/Plantilla.js';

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

export function renderizarHTML(cv: ContenidoCV, plantilla: Plantilla): string {
  const plantillaId = plantilla.valor();
  const dp = cv.datosPersonales;

  // Base properties to avoid repeating deep access
  const skills = cv.habilidades;
  const exp = cv.experiencias;
  const edu = cv.educacion;
  const idms = cv.idiomas;

  const contactoStr = [dp.email.valor(), dp.telefono, dp.ubicacion]
    .filter((v): v is string => Boolean(v))
    .map(escapar)
    .join(' · ');

  // Helpers
  const renderExpLogros = (logros: readonly string[]) => {
    return logros.length > 0
      ? logros.map((l) => `<li>${escapar(l)}</li>`).join('')
      : `<li>Integra la lista de responsabilidades para esta posición.</li>`;
  };

  const cssReset = `
    * { box-sizing: border-box; }
    body, html { margin: 0; padding: 0; width: 210mm; height: 297mm; overflow: hidden; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page { width: 100%; height: 100%; }
  `;

  // ------------------------------------------
  // HARVARD
  // ------------------------------------------
  if (plantillaId === 'harvard') {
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
        <div class="text-center mb-6">
          <h1 class="text-[32px] font-normal uppercase tracking-[0.2em] mb-1">${escapar(dp.nombreCompleto)}</h1>
          <p class="text-[15px] italic text-gray-700">
             ${escapar(dp.email.valor())} ${dp.telefono ? `• ${escapar(dp.telefono)}` : ''} ${dp.ubicacion ? `• ${escapar(dp.ubicacion)}` : ''}
          </p>
        </div>
        
        ${
          exp.length > 0
            ? `
          <div class="mb-6">
             <h2 class="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-4 pb-1">Experiencia Profesional</h2>
             ${exp
               .map(
                 (e) => `
               <div class="mb-4">
                 <div class="flex justify-between items-baseline mb-1">
                   <h3 class="font-bold text-[16px]">${escapar(e.empresa)}</h3>
                   <span class="italic text-[15px]">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
                 </div>
                 <div class="italic text-[14px] mb-2">${escapar(e.puesto)}</div>
                 <ul class="list-disc ml-6 space-y-1 text-[14.5px]">
                   ${renderExpLogros(e.logros)}
                 </ul>
               </div>
             `,
               )
               .join('')}
          </div>
        `
            : ''
        }

        ${
          edu.length > 0
            ? `
          <div class="mb-6">
             <h2 class="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-4 pb-1">Educación</h2>
             ${edu
               .map(
                 (e) => `
               <div class="mb-4">
                 <div class="flex justify-between items-baseline mb-1">
                   <div class="font-bold text-[16px]">${escapar(e.institucion)}</div>
                   <span class="italic text-[15px]">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
                 </div>
                 <div class="italic text-[14px] mb-1">${escapar(e.titulo)}</div>
               </div>
             `,
               )
               .join('')}
          </div>
        `
            : ''
        }

        ${
          skills.length > 0
            ? `
          <div>
             <h2 class="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-3 pb-1">Habilidades Duras</h2>
             <p class="text-[15px] leading-relaxed">
               <span class="font-bold">Competencias: </span> 
               ${skills.map((s) => `${escapar(s.nombre)} (${escapar(s.nivel)})`).join(' • ')}
             </p>
          </div>
        `
            : ''
        }
      </div>
    </body>
    </html>`;
  }

  // ------------------------------------------
  // MODERNA (2 Columns)
  // ------------------------------------------
  if (plantillaId === 'moderna') {
    return `<!doctype html>
    <html lang="es">
    <head>
      <meta charset="utf-8" />
      <title>${escapar(dp.nombreCompleto)}</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>${cssReset}</style>
    </head>
    <body class="bg-white">
      <div class="page font-sans flex text-slate-800">
        <!-- Columna Izquierda -->
        <div class="w-[30%] h-full bg-[#1e293b] text-white p-8 flex flex-col pt-[80px]">
           <h2 class="text-sm uppercase tracking-widest font-bold text-slate-400 mb-3 border-b border-slate-700 pb-2">Contacto</h2>
           <div class="text-[13.5px] space-y-2.5 mb-10 text-slate-200">
              ${dp.email ? `<div><div>Email</div><div class="font-medium text-white">${escapar(dp.email.valor())}</div></div>` : ''}
              ${dp.telefono ? `<div><div>Teléfono</div><div class="font-medium text-white">${escapar(dp.telefono)}</div></div>` : ''}
              ${dp.ubicacion ? `<div><div>Ciudad</div><div class="font-medium text-white">${escapar(dp.ubicacion)}</div></div>` : ''}
           </div>

           ${
             skills.length > 0
               ? `
             <h2 class="text-sm uppercase tracking-widest font-bold text-slate-400 mb-3 border-b border-slate-700 pb-2">Top Skills</h2>
             <div class="flex flex-col gap-3">
               ${skills
                 .map(
                   (s) => `
                 <div>
                   <div class="text-[13px] font-medium flex justify-between mb-1">
                      <span>${escapar(s.nombre)}</span>
                      <span class="text-slate-400 text-xs uppercase">${escapar(s.nivel)}</span>
                   </div>
                   <div class="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                     <div class="bg-blue-400 h-full" style="width: ${s.nivel === 'experto' ? '100%' : s.nivel === 'avanzado' ? '75%' : s.nivel === 'intermedio' ? '50%' : '25%'}"></div>
                   </div>
                 </div>
               `,
                 )
                 .join('')}
             </div>
           `
               : ''
           }

           ${
             idms.length > 0
               ? `
             <h2 class="text-sm uppercase tracking-widest font-bold text-slate-400 mt-10 mb-3 border-b border-slate-700 pb-2">Idiomas</h2>
             <div class="flex flex-col gap-1 text-[13.5px]">
               ${idms
                 .map(
                   (i) => `
                 <div class="flex justify-between font-medium"><span>${escapar(i.nombre)}</span><span class="text-slate-400">${escapar(i.nivel)}</span></div>
               `,
                 )
                 .join('')}
             </div>
           `
               : ''
           }
        </div>
        
        <!-- Columna Derecha -->
        <div class="w-[70%] h-full bg-white p-10 pt-[80px]">
           <h1 class="text-[42px] font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-2">${escapar(dp.nombreCompleto)}</h1>
           <!-- Titulo placeholder under name if you have one, currently left blank in domain logic for person title -->
           <div class="mb-4"></div>

           ${
             exp.length > 0
               ? `
            <div class="mb-8">
               <h3 class="text-[18px] font-bold uppercase tracking-wider text-slate-800 border-l-4 border-blue-600 pl-3 mb-5">Experiencia</h3>
               ${exp
                 .map(
                   (e) => `
                 <div class="pl-4 mb-4">
                   <div class="flex justify-between items-baseline mb-1">
                     <div class="font-bold text-[16px] text-slate-900">${escapar(e.puesto)}</div>
                     <span class="font-medium text-[14px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
                   </div>
                   <div class="text-[15px] text-slate-500 font-medium mb-3">${escapar(e.empresa)}</div>
                   <ul class="list-disc ml-5 space-y-1.5 text-slate-600 text-[14.5px] leading-relaxed">
                     ${renderExpLogros(e.logros)}
                   </ul>
                 </div>
               `,
                 )
                 .join('')}
            </div>
           `
               : ''
           }

           ${
             edu.length > 0
               ? `
            <div>
               <h3 class="text-[18px] font-bold uppercase tracking-wider text-slate-800 border-l-4 border-blue-600 pl-3 mb-5">Educación</h3>
               ${edu
                 .map(
                   (e) => `
                 <div class="pl-4 mb-4">
                   <div class="flex justify-between items-baseline mb-1">
                     <div class="font-bold text-[16px] text-slate-900">${escapar(e.titulo)}</div>
                     <span class="font-medium text-[14px] text-slate-400">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
                   </div>
                   <div class="text-[15px] text-slate-500 font-medium mb-3">${escapar(e.institucion)}</div>
                 </div>
               `,
                 )
                 .join('')}
            </div>
           `
               : ''
           }
        </div>
      </div>
    </body>
    </html>`;
  }

  // ------------------------------------------
  // CLASICA (Default)
  // ------------------------------------------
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
         <div class="text-[14px] text-gray-500 mb-6 font-medium">
            ${contactoStr}
         </div>

         ${
           exp.length > 0
             ? `
            <div class="mb-6">
               <h2 class="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-[#2563eb]">Experiencia</h2>
               ${exp
                 .map(
                   (e) => `
                 <div class="mb-4">
                   <div class="mb-1 flex justify-between items-baseline">
                      <div class="font-bold text-[15.5px] text-gray-900">${escapar(e.puesto)} <span class="font-normal text-gray-500">— ${escapar(e.empresa)}</span></div>
                      <span class="text-[13px] text-gray-400">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
                   </div>
                   <ul class="list-disc ml-5 space-y-1 mt-2 text-[14.5px] text-gray-600 leading-relaxed">
                     ${renderExpLogros(e.logros)}
                   </ul>
                 </div>
               `,
                 )
                 .join('')}
            </div>
         `
             : ''
         }

         ${
           edu.length > 0
             ? `
            <div class="mb-6">
               <h2 class="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-[#2563eb]">Educación</h2>
               ${edu
                 .map(
                   (e) => `
                 <div class="mb-4">
                   <div class="mb-1 flex justify-between items-baseline">
                      <div class="font-bold text-[15.5px] text-gray-900">${escapar(e.titulo)}</div>
                      <span class="text-[13px] text-gray-400">${escapar(periodo(e.fechaInicio, e.fechaFin))}</span>
                   </div>
                   <div class="text-[14.5px] text-gray-600 mt-0.5">${escapar(e.institucion)}</div>
                 </div>
               `,
                 )
                 .join('')}
            </div>
         `
             : ''
         }

         ${
           skills.length > 0
             ? `
            <div>
               <h2 class="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-[#2563eb]">Habilidades</h2>
               <ul class="flex flex-wrap gap-2 text-[14.5px]">
                 ${skills
                   .map(
                     (s) => `
                   <li class="px-3 py-1 rounded bg-gray-50 border border-gray-200 text-gray-700 font-medium">${escapar(s.nombre)} <span class="text-gray-400 ml-1 text-xs uppercase">${escapar(s.nivel)}</span></li>
                 `,
                   )
                   .join('')}
               </ul>
            </div>
         `
             : ''
         }
      </div>
    </body>
    </html>`;
}
