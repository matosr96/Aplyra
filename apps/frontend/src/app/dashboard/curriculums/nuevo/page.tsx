'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  LayoutTemplate,
  UserCircle2,
  Briefcase,
  GraduationCap,
  Sparkles,
  Save,
  ArrowLeft,
  Plus,
  Trash2,
} from 'lucide-react';

interface Skill {
  nombre: string;
  nivel: 'basico' | 'intermedio' | 'avanzado' | 'experto';
}

interface Experiencia {
  id: string;
  empresa: string;
  puesto: string;
  fechaInicio: string;
  fechaFin: string;
  logros: string;
}

interface Educacion {
  id: string;
  institucion: string;
  titulo: string;
  fechaInicio: string;
  fechaFin: string;
}

const NIVELES = ['basico', 'intermedio', 'avanzado', 'experto'] as const;

type Step = 'plantillas' | 'datos' | 'experiencia' | 'educacion' | 'habilidades';

export default function CrearCurriculumPage() {
  const router = useRouter();
  const [pasoActivo, setPasoActivo] = useState<Step>('plantillas');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [titulo, setTitulo] = useState('Mi Nuevo CV');
  const [plantillaId, setPlantillaId] = useState<'clasica' | 'moderna' | 'harvard'>('moderna');

  const [nombreCompleto, setNombreCompleto] = useState('Juan Alejandro Pérez');
  const [email, setEmail] = useState('juan.perez@email.com');
  const [telefono, setTelefono] = useState('+34 600 000 000');
  const [ubicacion, setUbicacion] = useState('Madrid, España');

  // Dynamic Arrays
  const [experiencias, setExperiencias] = useState<Experiencia[]>([
    {
      id: crypto.randomUUID(),
      empresa: '',
      puesto: '',
      fechaInicio: '2022-01-01',
      fechaFin: '',
      logros: '',
    },
  ]);

  const [educacion, setEducacion] = useState<Educacion[]>([
    {
      id: crypto.randomUUID(),
      institucion: '',
      titulo: '',
      fechaInicio: '2018-01-01',
      fechaFin: '',
    },
  ]);

  const [skillNombre, setSkillNombre] = useState('');
  const [skillNivel, setSkillNivel] = useState<Skill['nivel']>('intermedio');
  const [skills, setSkills] = useState<Skill[]>([
    { nombre: 'Desarrollo Frontend', nivel: 'avanzado' },
    { nombre: 'Gestión de Equipos', nivel: 'intermedio' },
    { nombre: 'Next.js & React', nivel: 'experto' },
  ]);

  const [idiomas] = useState([
    { nombre: 'Inglés', nivel: 'C1' },
    { nombre: 'Español', nivel: 'Nativo' },
  ]);

  // Modificadores de Arrays
  function updateExperiencia(id: string, field: keyof Experiencia, value: string) {
    setExperiencias((prev) => prev.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  }

  function addExperiencia() {
    setExperiencias((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        empresa: '',
        puesto: '',
        fechaInicio: '',
        fechaFin: '',
        logros: '',
      },
    ]);
  }

  function removeExperiencia(id: string) {
    setExperiencias((prev) => prev.filter((e) => e.id !== id));
  }

  function updateEducacion(id: string, field: keyof Educacion, value: string) {
    setEducacion((prev) => prev.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  }

  function addEducacion() {
    setEducacion((prev) => [
      ...prev,
      { id: crypto.randomUUID(), institucion: '', titulo: '', fechaInicio: '', fechaFin: '' },
    ]);
  }

  function removeEducacion(id: string) {
    setEducacion((prev) => prev.filter((e) => e.id !== id));
  }

  function agregarSkill(): void {
    if (!skillNombre.trim()) return;
    setSkills([...skills, { nombre: skillNombre.trim(), nivel: skillNivel }]);
    setSkillNombre('');
  }

  function quitarSkill(idx: number): void {
    setSkills(skills.filter((_, i) => i !== idx));
  }

  async function onSave(): Promise<void> {
    setError(null);
    setEnviando(true);
    try {
      const body = {
        titulo,
        plantillaId,
        datosPersonales: {
          nombreCompleto,
          email,
          telefono: telefono || null,
          ubicacion: ubicacion || null,
          linkedin: null,
          github: null,
          portfolio: null,
        },
        experiencias: experiencias
          .filter((e) => e.empresa.trim())
          .map((e) => ({
            empresa: e.empresa,
            puesto: e.puesto,
            fechaInicio: new Date(e.fechaInicio || new Date()).toISOString(),
            fechaFin: e.fechaFin ? new Date(e.fechaFin).toISOString() : null,
            logros: e.logros
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean),
          })),
        educacion: educacion
          .filter((edu) => edu.institucion.trim())
          .map((edu) => ({
            institucion: edu.institucion,
            titulo: edu.titulo,
            fechaInicio: new Date(edu.fechaInicio || new Date()).toISOString(),
            fechaFin: edu.fechaFin ? new Date(edu.fechaFin).toISOString() : null,
          })),
        habilidades: skills,
        idiomas,
        certificaciones: [],
      };
      await api.post('/curriculums', body);
      router.push('/dashboard/curriculums');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado al guardar.');
    } finally {
      setEnviando(false);
    }
  }

  const renderNavButton = (step: Step, icon: React.ReactNode, label: string) => {
    const isActive = pasoActivo === step;
    return (
      <button
        onClick={() => setPasoActivo(step)}
        className={`flex w-full flex-col items-center justify-center gap-1.5 p-3 rounded-xl transition-all duration-300 ${
          isActive ? 'bg-ink text-white shadow-lg' : 'text-ink-soft hover:bg-surface hover:text-ink'
        }`}
      >
        {icon}
        <span className="text-[10px] font-semibold tracking-wide uppercase">{label}</span>
      </button>
    );
  };

  const sharedData = {
    nombreCompleto,
    email,
    telefono,
    ubicacion,
    experiencias,
    educacion,
    skills,
    idiomas,
  };

  return (
    <div className="-m-6 flex h-[calc(100vh)] overflow-hidden font-sans">
      {/* 1. Navbar Ultra-Minimal (Dark Canvas Feel) */}
      <nav className="flex w-[90px] flex-col items-center border-r border-[#1e293b] bg-[#0f172a] px-2 py-6 z-20 shrink-0">
        <button
          onClick={() => router.back()}
          className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white hover:text-[#0f172a]"
          title="Regresar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="flex w-full flex-col gap-3">
          {renderNavButton('plantillas', <LayoutTemplate className="h-6 w-6" />, 'Plantillas')}
          {renderNavButton('datos', <UserCircle2 className="h-6 w-6" />, 'Datos')}
          {renderNavButton('experiencia', <Briefcase className="h-6 w-6" />, 'Experiencia')}
          {renderNavButton('educacion', <GraduationCap className="h-6 w-6" />, 'Educación')}
          {renderNavButton('habilidades', <Sparkles className="h-6 w-6" />, 'Skills')}
        </div>
      </nav>

      {/* 2. Panel Central (Herramientas Flotantes y Contenido) */}
      <section className="flex w-[380px] lg:w-[420px] flex-col border-r border-ink/10 bg-[#f8fafc] shadow-[4px_0_30px_rgba(0,0,0,0.03)] z-10 shrink-0">
        <header className="border-b border-ink/5 bg-white px-6 py-6 drop-shadow-sm flex-shrink-0">
          <label className="text-[10px] font-bold text-brand uppercase tracking-wider mb-1 block">
            Nombre del Documento
          </label>
          <Input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="h-auto border-0 bg-transparent px-0 text-2xl font-bold text-ink shadow-none focus-visible:ring-0"
            placeholder="Nombra este CV..."
          />
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-8 custom-scrollbar">
          {pasoActivo === 'plantillas' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="text-xl font-bold text-ink tracking-tight">Filtros de Diseño</h3>
                <p className="mt-1 text-sm text-ink-soft">
                  El lienzo de trabajo se actualizará de inmediato al seleccionar una plantilla.
                </p>
              </div>
              <div className="grid gap-5 mt-4">
                <TemplateCardSelector
                  id="moderna"
                  name="Moderna"
                  desc="Dos Columnas • SaaS Premium"
                  active={plantillaId === 'moderna'}
                  onClick={() => setPlantillaId('moderna')}
                  data={sharedData}
                />
                <TemplateCardSelector
                  id="harvard"
                  name="Harvard Escolar"
                  desc="Tradición • Doble Borde Superior"
                  active={plantillaId === 'harvard'}
                  onClick={() => setPlantillaId('harvard')}
                  data={sharedData}
                />
                <TemplateCardSelector
                  id="clasica"
                  name="Ejecutiva Clásica"
                  desc="ATS System • Minimalismo Gris"
                  active={plantillaId === 'clasica'}
                  onClick={() => setPlantillaId('clasica')}
                  data={sharedData}
                />
              </div>
            </div>
          )}

          {pasoActivo === 'datos' && (
            <div className="space-y-5 animate-fade-in">
              <h3 className="text-xl font-bold text-ink tracking-tight mb-2">Acerca de Ti</h3>
              <div className="space-y-4 bg-white p-5 rounded-xl border border-ink/5 shadow-sm">
                <div className="space-y-1">
                  <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                    Nombre Completo
                  </Label>
                  <Input
                    className="bg-surface-subtle border-none"
                    value={nombreCompleto}
                    onChange={(e) => setNombreCompleto(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                    Email
                  </Label>
                  <Input
                    type="email"
                    className="bg-surface-subtle border-none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                    Teléfono
                  </Label>
                  <Input
                    className="bg-surface-subtle border-none"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                    Ciudad, País
                  </Label>
                  <Input
                    className="bg-surface-subtle border-none"
                    value={ubicacion}
                    onChange={(e) => setUbicacion(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {pasoActivo === 'experiencia' && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-ink tracking-tight">Experiencia Laboral</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={addExperiencia}
                  className="text-brand hover:text-brand-deep hover:bg-brand/10 h-8 px-2"
                >
                  <Plus className="h-4 w-4 mr-1" /> Nuevo
                </Button>
              </div>

              <div className="space-y-6">
                {experiencias.map((exp, i) => (
                  <div
                    key={exp.id}
                    className="relative bg-white p-5 rounded-xl border border-ink/5 shadow-sm"
                  >
                    {experiencias.length > 1 && (
                      <button
                        onClick={() => removeExperiencia(exp.id)}
                        className="absolute top-4 right-4 text-ink-muted hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    <div className="font-bold text-ink text-sm mb-4 border-b pb-2 border-ink/5 flex items-center gap-2">
                      <div className="w-5 h-5 rounded bg-brand/10 text-brand flex items-center justify-center text-xs">
                        {i + 1}
                      </div>
                      Posición
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                          Compañía / Empresa
                        </Label>
                        <Input
                          className="bg-surface-subtle border-none"
                          value={exp.empresa}
                          onChange={(e) => updateExperiencia(exp.id, 'empresa', e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                          Cargo
                        </Label>
                        <Input
                          className="bg-surface-subtle border-none"
                          value={exp.puesto}
                          onChange={(e) => updateExperiencia(exp.id, 'puesto', e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                            Inicio
                          </Label>
                          <Input
                            type="date"
                            className="bg-surface-subtle border-none text-xs"
                            value={exp.fechaInicio}
                            onChange={(e) =>
                              updateExperiencia(exp.id, 'fechaInicio', e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                            Fin (Vacío=Actual)
                          </Label>
                          <Input
                            type="date"
                            className="bg-surface-subtle border-none text-xs"
                            value={exp.fechaFin}
                            onChange={(e) => updateExperiencia(exp.id, 'fechaFin', e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-1 pt-1">
                        <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                          Logros destacados (Saltos de Línea)
                        </Label>
                        <Textarea
                          className="bg-surface-subtle border-none resize-none"
                          rows={4}
                          value={exp.logros}
                          onChange={(e) => updateExperiencia(exp.id, 'logros', e.target.value)}
                          placeholder="• Lideré un equipo de 5 personas..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pasoActivo === 'educacion' && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-ink tracking-tight">Formación Formal</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={addEducacion}
                  className="text-brand hover:text-brand-deep hover:bg-brand/10 h-8 px-2"
                >
                  <Plus className="h-4 w-4 mr-1" /> Nuevo
                </Button>
              </div>

              <div className="space-y-6">
                {educacion.map((edu, i) => (
                  <div
                    key={edu.id}
                    className="relative bg-white p-5 rounded-xl border border-ink/5 shadow-sm"
                  >
                    {educacion.length > 1 && (
                      <button
                        onClick={() => removeEducacion(edu.id)}
                        className="absolute top-4 right-4 text-ink-muted hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    <div className="font-bold text-ink text-sm mb-4 border-b pb-2 border-ink/5 flex items-center gap-2">
                      <div className="w-5 h-5 rounded bg-brand/10 text-brand flex items-center justify-center text-xs">
                        {i + 1}
                      </div>
                      Institución
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                          Universidad / Centro
                        </Label>
                        <Input
                          className="bg-surface-subtle border-none"
                          value={edu.institucion}
                          onChange={(e) => updateEducacion(edu.id, 'institucion', e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                          Título de Grado
                        </Label>
                        <Input
                          className="bg-surface-subtle border-none"
                          value={edu.titulo}
                          onChange={(e) => updateEducacion(edu.id, 'titulo', e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                            Inicio
                          </Label>
                          <Input
                            type="date"
                            className="bg-surface-subtle border-none text-xs"
                            value={edu.fechaInicio}
                            onChange={(e) => updateEducacion(edu.id, 'fechaInicio', e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-ink-muted font-bold uppercase tracking-wider">
                            Fin / Graduación
                          </Label>
                          <Input
                            type="date"
                            className="bg-surface-subtle border-none text-xs"
                            value={edu.fechaFin}
                            onChange={(e) => updateEducacion(edu.id, 'fechaFin', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pasoActivo === 'habilidades' && (
            <div className="space-y-5 animate-fade-in">
              <h3 className="text-xl font-bold text-ink tracking-tight mb-2">Top Skills</h3>
              <div className="flex flex-wrap gap-2 mb-2">
                {skills.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => quitarSkill(i)}
                    type="button"
                    className="group rounded-md flex items-center bg-white border border-ink/10 px-2.5 py-1.5 text-xs shadow-sm hover:border-red-400 hover:bg-red-50 transition-colors"
                  >
                    <span className="font-semibold text-ink group-hover:text-red-700">
                      {s.nombre}
                    </span>
                    <span className="ml-1.5 text-ink-muted group-hover:text-red-500">✕</span>
                  </button>
                ))}
                {skills.length === 0 && (
                  <span className="text-sm text-ink-muted italic">
                    Aún no hay habilidades registradas.
                  </span>
                )}
              </div>

              <div className="space-y-4 pt-6 mt-6 border-t border-ink/10">
                <h4 className="text-sm font-semibold text-ink">Añadir Nueva Habilidad</h4>
                <div className="space-y-2">
                  <Input
                    placeholder="Ej: Figma, React, Ventas"
                    className="bg-white border-ink/10"
                    value={skillNombre}
                    onChange={(e) => setSkillNombre(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <select
                    value={skillNivel}
                    onChange={(e) => setSkillNivel(e.target.value as Skill['nivel'])}
                    className="w-full rounded-md border border-ink/10 bg-white px-3 py-2.5 text-sm font-medium text-ink shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  >
                    {NIVELES.map((n) => (
                      <option key={n} value={n}>
                        {n.charAt(0).toUpperCase() + n.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="button"
                  className="w-full bg-brand text-white shadow-md shadow-brand/20 hover:bg-brand-deep"
                  onClick={agregarSkill}
                >
                  Confirmar Skill
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="p-5 bg-white border-t border-ink/10 drop-shadow-[0_-5px_15px_rgba(0,0,0,0.02)] flex-shrink-0">
          {error && (
            <p className="mb-3 rounded bg-red-50 p-2 text-center text-xs font-semibold text-rose-600">
              {error}
            </p>
          )}
          <Button
            onClick={onSave}
            disabled={enviando}
            className="w-full py-6 text-sm bg-ink text-white font-bold shadow-lg shadow-ink/20 hover:bg-[#1e293b]"
          >
            <Save className="h-4 w-4 mr-2" />
            {enviando ? 'Guardando en la Nube...' : 'Exportar y Finalizar'}
          </Button>
        </div>
      </section>

      {/* 3. Escenario / Lienzo a Pantalla Completa tipo Canva */}
      <main className="flex-1 relative overflow-auto bg-[#e5e7eb] flex items-center justify-center pt-10 pb-20 custom-scrollbar">
        {/* Fondo inmersivo */}
        <div className="absolute inset-0 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+CiAgPGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMCwwLDAsMC4wNykiIC8+Cjwvc3ZnPg==')] bg-[length:22px_22px]" />

        {/* Contenedor que imita una página A4 perfecta escalada a la vista */}
        <div className="relative w-[794px] min-h-[1123px] bg-white shadow-[0_30px_100px_-15px_rgba(0,0,0,0.3)] ring-1 ring-black/5 mx-auto transform-gpu transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] scale-[0.55] sm:scale-[0.65] md:scale-[0.8] lg:scale-[0.9] xl:scale-100 flex-shrink-0 origin-top">
          <CanvasContent plantilla={plantillaId} data={sharedData} />
        </div>
      </main>
    </div>
  );
}

// ----------------------------------------------------
// Card Selector de Plantillas
// ----------------------------------------------------
function TemplateCardSelector({
  id,
  name,
  desc,
  active,
  onClick,
  data,
}: {
  id: string;
  name: string;
  desc: string;
  active: boolean;
  onClick: () => void;
  data: any;
}) {
  return (
    <div
      onClick={onClick}
      className={`group relative cursor-pointer overflow-hidden rounded-xl border-2 transition-all duration-300 bg-white ${
        active
          ? 'border-brand shadow-lg shadow-brand/10 ring-2 ring-brand ring-offset-2'
          : 'border-transparent shadow-sm hover:border-ink/20 hover:shadow-md'
      }`}
    >
      <div className="flex items-center p-3 relative h-[140px]">
        {/* Usar Scale para renderizar el Canvas Real en Miniatura O_O Magia pura! */}
        <div className="absolute top-2 left-2 w-[79px] h-[112px] bg-white border border-black/5 shadow-sm overflow-hidden pointer-events-none rounded transition-transform duration-500 group-hover:scale-105 origin-top-left flex items-start justify-start">
          <div className="w-[794px] h-[1123px] origin-top-left scale-[0.100]">
            <CanvasContent plantilla={id} data={data} mini />
          </div>
        </div>

        <div className="absolute left-[105px] right-2 top-0 bottom-0 flex flex-col justify-center gap-1.5">
          <h4
            className={`text-[15px] font-bold tracking-tight ${active ? 'text-brand' : 'text-ink'}`}
          >
            {name}
          </h4>
          <span className="text-[12px] text-ink-soft leading-tight font-medium">{desc}</span>
          {id !== 'clasica' && (
            <span className="mt-1 w-max rounded bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand uppercase tracking-wider">
              Premium
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Renderizador HTML Inmersivo (Mapeando Multi-Experiencias)
// ----------------------------------------------------
function CanvasContent({
  plantilla,
  data,
  mini = false,
}: {
  plantilla: string;
  data: any;
  mini?: boolean;
}) {
  const yearMonth = (d: string) => (d ? d.substring(0, 7).replace('-', '/') : 'Actual');
  const formatLogros = (txt: string) => (txt ? txt.split('\n').filter(Boolean) : []);

  // Limpiamos arrays de vacíos para no renderizar cajas extrañas en el lienzo
  const validExp = Array.isArray(data.experiencias)
    ? data.experiencias.filter((e: any) => e.empresa || e.puesto)
    : [];
  const validEdu = Array.isArray(data.educacion)
    ? data.educacion.filter((e: any) => e.institucion || e.titulo)
    : [];

  if (plantilla === 'harvard') {
    return (
      <div className="w-full h-full font-serif text-black p-[60px] flex flex-col">
        <div className="text-center mb-6">
          <h1 className="text-[32px] font-normal uppercase tracking-[0.2em] mb-1">
            {data.nombreCompleto || 'Tu Nombre'}
          </h1>
          <p className="text-[15px] italic text-gray-700">
            {data.email} • {data.telefono} {data.ubicacion && `• ${data.ubicacion}`}
          </p>
        </div>

        {(validExp.length > 0 || !mini) && (
          <div className="mb-6">
            <h2 className="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-4 pb-1">
              Experiencia Profesional
            </h2>
            {validExp.length > 0 ? (
              validExp.map((e: any, idx: number) => (
                <div key={idx} className="mb-4">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-bold text-[16px]">{e.empresa || 'Nombre Empresa'}</h3>
                    <span className="italic text-[15px]">
                      {yearMonth(e.fechaInicio)} – {yearMonth(e.fechaFin)}
                    </span>
                  </div>
                  <div className="italic text-[14px] mb-2">{e.puesto || 'Puesto Desempeñado'}</div>
                  <ul className="list-disc ml-6 space-y-1 text-[14.5px]">
                    {formatLogros(e.logros).length > 0 ? (
                      formatLogros(e.logros).map((l, i) => <li key={i}>{l}</li>)
                    ) : (
                      <li>Agrega detalles a tu experiencia para mejorar tu perfil.</li>
                    )}
                  </ul>
                </div>
              ))
            ) : (
              <div className="text-center italic opacity-60 text-sm">
                Sin experiencia agregada. Añade una en el panel izquierdo.
              </div>
            )}
          </div>
        )}

        {(validEdu.length > 0 || !mini) && (
          <div className="mb-6">
            <h2 className="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-4 pb-1">
              Educación
            </h2>
            {validEdu.length > 0 ? (
              validEdu.map((edu: any, idx: number) => (
                <div key={idx} className="mb-4">
                  <div className="flex justify-between items-baseline mb-1">
                    <div className="font-bold text-[16px]">{edu.institucion || 'Universidad'}</div>
                    <span className="italic text-[15px]">
                      {yearMonth(edu.fechaInicio)} – {yearMonth(edu.fechaFin)}
                    </span>
                  </div>
                  <div className="italic text-[14px] mb-1">{edu.titulo || 'Grado académico'}</div>
                </div>
              ))
            ) : (
              <div className="text-center italic opacity-60 text-sm">
                Agrega tu formación académica.
              </div>
            )}
          </div>
        )}

        {(data.skills.length > 0 || !mini) && (
          <div>
            <h2 className="text-[18px] font-bold uppercase tracking-widest text-center border-b-[2px] border-black border-double mb-3 pb-1">
              Habilidades Duras
            </h2>
            <p className="text-[15px] leading-relaxed">
              <span className="font-bold">Software & Análisis: </span>
              {data.skills.length > 0
                ? data.skills.map((s: any) => `${s.nombre} (${s.nivel})`).join(' • ')
                : 'Microsoft Excel (Avanzado) • Python (Intermedio)'}
            </p>
          </div>
        )}
      </div>
    );
  }

  if (plantilla === 'moderna') {
    return (
      <div className="w-full min-h-full font-sans flex text-slate-800">
        <div className="w-[30%] min-h-full bg-[#1e293b] text-white p-8 flex flex-col pt-[80px]">
          <h2 className="text-sm uppercase tracking-widest font-bold text-slate-400 mb-3 border-b border-slate-700 pb-2">
            Contacto
          </h2>
          <div className="text-[13.5px] space-y-2.5 mb-10 text-slate-200">
            {data.email && (
              <div>
                <div>Email</div>
                <div className="font-medium text-white break-words">{data.email}</div>
              </div>
            )}
            {data.telefono && (
              <div>
                <div>Teléfono</div>
                <div className="font-medium text-white">{data.telefono}</div>
              </div>
            )}
            {data.ubicacion && (
              <div>
                <div>Ciudad</div>
                <div className="font-medium text-white">{data.ubicacion}</div>
              </div>
            )}
          </div>

          {(data.skills.length > 0 || !mini) && (
            <>
              <h2 className="text-sm uppercase tracking-widest font-bold text-slate-400 mb-3 border-b border-slate-700 pb-2">
                Top Skills
              </h2>
              <div className="flex flex-col gap-3">
                {data.skills.length > 0 ? (
                  data.skills.map((s: any, i: number) => (
                    <div key={i}>
                      <div className="text-[13px] font-medium flex justify-between mb-1">
                        <span>{s.nombre}</span>
                        <span className="text-slate-400 text-[10px] uppercase">{s.nivel}</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-400 h-full"
                          style={{
                            width:
                              s.nivel === 'experto'
                                ? '100%'
                                : s.nivel === 'avanzado'
                                  ? '75%'
                                  : s.nivel === 'intermedio'
                                    ? '50%'
                                    : '25%',
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-[13px] text-slate-500">Agrega habilidades</div>
                )}
              </div>
            </>
          )}

          {data.idiomas?.length > 0 && (
            <>
              <h2 className="text-sm uppercase tracking-widest font-bold text-slate-400 mt-10 mb-3 border-b border-slate-700 pb-2">
                Idiomas
              </h2>
              <div className="flex flex-col gap-1 text-[13.5px]">
                {data.idiomas.map((i: any, idx: number) => (
                  <div key={idx} className="flex justify-between font-medium">
                    <span>{i.nombre}</span>
                    <span className="text-slate-400">{i.nivel}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="w-[70%] min-h-full bg-white p-10 pt-[80px]">
          <h1 className="text-[42px] font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-2">
            {data.nombreCompleto || 'Tu Nombre'}
          </h1>
          {validExp.length > 0 && validExp[0].puesto && (
            <h2 className="text-[20px] font-semibold text-blue-600 mb-8">{validExp[0].puesto}</h2>
          )}
          {!validExp.length && <div className="mb-8" />}

          {(validExp.length > 0 || !mini) && (
            <div className="mb-8 relative">
              <h3 className="text-[18px] font-bold uppercase tracking-wider text-slate-800 border-l-4 border-blue-600 pl-3 mb-5">
                Experiencia Profesional
              </h3>
              {validExp.length > 0 ? (
                validExp.map((e: any, idx: number) => (
                  <div key={idx} className="pl-4 mb-6 relative">
                    <div className="flex justify-between items-baseline mb-1">
                      <div className="font-bold text-[16px] text-slate-900">
                        {e.puesto || 'Cargo'}
                      </div>
                      <span className="font-medium text-[14px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {yearMonth(e.fechaInicio)} – {yearMonth(e.fechaFin)}
                      </span>
                    </div>
                    <div className="text-[15px] text-slate-500 font-medium mb-3">
                      {e.empresa || 'Empresa'}
                    </div>
                    <ul className="list-disc ml-5 space-y-1.5 text-slate-600 text-[14.5px] leading-relaxed">
                      {formatLogros(e.logros).length > 0 ? (
                        formatLogros(e.logros).map((l, i) => <li key={i}>{l}</li>)
                      ) : (
                        <li>
                          Describe aquí tus triunfos, metas concretadas y tecnologías o herramientas
                          que usaste en tu día a día.
                        </li>
                      )}
                    </ul>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 italic font-medium ml-4">
                  Completa el formulario lateral para agregar tu trayectoria.
                </div>
              )}
            </div>
          )}

          {(validEdu.length > 0 || !mini) && (
            <div>
              <h3 className="text-[18px] font-bold uppercase tracking-wider text-slate-800 border-l-4 border-blue-600 pl-3 mb-5">
                Educación Formal
              </h3>
              {validEdu.length > 0 ? (
                validEdu.map((edu: any, idx: number) => (
                  <div key={idx} className="pl-4 mb-5">
                    <div className="flex justify-between items-baseline mb-1">
                      <div className="font-bold text-[16px] text-slate-900">
                        {edu.titulo || 'Grado Universitario'}
                      </div>
                      <span className="font-medium text-[14px] text-slate-400">
                        {yearMonth(edu.fechaInicio)} – {yearMonth(edu.fechaFin)}
                      </span>
                    </div>
                    <div className="text-[15px] text-slate-500 font-medium">
                      {edu.institucion || 'Nombre de Universidad'}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 italic font-medium ml-4">
                  Tu grado universitario irá aquí.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Clásica
  return (
    <div className="w-full h-full font-sans text-gray-800 bg-white p-[50px] flex flex-col">
      <h1 className="text-[34px] font-bold mb-1 text-gray-900 tracking-tight">
        {data.nombreCompleto || 'Tu Nombre'}
      </h1>
      <div className="text-[14px] text-gray-500 mb-6 font-medium">
        {[data.email, data.telefono, data.ubicacion].filter(Boolean).join(' · ')}
      </div>

      {(validExp.length > 0 || !mini) && (
        <div className="mb-6">
          <h2 className="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-brand">
            Experiencia
          </h2>
          {validExp.length > 0 ? (
            validExp.map((e: any, idx: number) => (
              <div key={idx} className="mb-5">
                <div className="mb-1 flex justify-between items-baseline">
                  <div className="font-bold text-[15.5px] text-gray-900">
                    {e.puesto || 'Desarrollador'}{' '}
                    <span className="font-normal text-gray-500">
                      — {e.empresa || 'Empresa Inc'}
                    </span>
                  </div>
                  <span className="text-[13px] text-gray-400 whitespace-nowrap ml-2">
                    {yearMonth(e.fechaInicio)} – {yearMonth(e.fechaFin)}
                  </span>
                </div>
                <ul className="list-disc ml-5 space-y-1 mt-2 text-[14.5px] text-gray-600 leading-relaxed">
                  {formatLogros(e.logros).length > 0 ? (
                    formatLogros(e.logros).map((l, i) => <li key={i}>{l}</li>)
                  ) : (
                    <li>Lista de actividades.</li>
                  )}
                </ul>
              </div>
            ))
          ) : (
            <div className="text-sm italic text-gray-400 whitespace-pre">
              Agrega tus empleos recientes.
            </div>
          )}
        </div>
      )}

      {(validEdu.length > 0 || !mini) && (
        <div className="mb-6">
          <h2 className="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-brand">
            Educación
          </h2>
          {validEdu.length > 0 ? (
            validEdu.map((edu: any, idx: number) => (
              <div key={idx} className="mb-4">
                <div className="mb-1 flex justify-between items-baseline">
                  <div className="font-bold text-[15.5px] text-gray-900">
                    {edu.titulo || 'Título Profesional'}
                  </div>
                  <span className="text-[13px] text-gray-400 whitespace-nowrap ml-2">
                    {yearMonth(edu.fechaInicio)} – {yearMonth(edu.fechaFin)}
                  </span>
                </div>
                <div className="text-[14.5px] text-gray-600 mt-0.5">
                  {edu.institucion || 'Institución Universitaria'}
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm italic text-gray-400">Tu historial escolar.</div>
          )}
        </div>
      )}

      {(data.skills.length > 0 || !mini) && (
        <div>
          <h2 className="text-[16px] font-bold uppercase tracking-wider border-b-2 border-gray-100 pb-2 mb-4 text-brand">
            Habilidades
          </h2>
          <ul className="flex flex-wrap gap-2 text-[14.5px]">
            {data.skills.length > 0 ? (
              data.skills.map((s: any, i: number) => (
                <li
                  key={i}
                  className="px-3 py-1 rounded bg-gray-50 border border-gray-200 text-gray-700 font-medium"
                >
                  {s.nombre} <span className="text-gray-400 ml-1 text-xs uppercase">{s.nivel}</span>
                </li>
              ))
            ) : (
              <li className="px-3 py-1 border text-sm text-gray-400 border-dashed">
                Tus Herramientas
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
