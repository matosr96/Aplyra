'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  obtenerPerfil,
  guardarPerfil,
  importarPerfilDesdeArchivo,
  type GuardarPerfilBody,
  type PerfilImportado,
} from '@/lib/perfil';
import { useApiError } from '@/hooks/useApiError';
import {
  NIVELES_HABILIDAD,
  NIVELES_IDIOMA,
  type NivelHabilidad,
  type NivelIdioma,
} from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  LocationFields,
  ubicacionACadena,
  ubicacionDesdeCadena,
  type Ubicacion,
} from '@/components/forms/LocationFields';
import {
  PhoneFields,
  telefonoACadena,
  telefonoDesdeCadena,
  type Telefono,
} from '@/components/forms/PhoneFields';

interface ExperienciaForm {
  empresa: string;
  puesto: string;
  fechaInicio: string;
  fechaFin: string;
  logros: string;
}

interface EducacionForm {
  institucion: string;
  titulo: string;
  fechaInicio: string;
  fechaFin: string;
}

const PASOS = [
  { id: 'datos', titulo: 'Datos personales' },
  { id: 'experiencia', titulo: 'Experiencia' },
  { id: 'educacion', titulo: 'Educación' },
  { id: 'skills', titulo: 'Skills e idiomas' },
  { id: 'confirmar', titulo: 'Confirmar' },
] as const;
type PasoId = (typeof PASOS)[number]['id'];

export default function OnboardingPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { usuario } = useAuth();
  const { error, manejar, limpiar } = useApiError();
  const [pasoIdx, setPasoIdx] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const paso: PasoId = PASOS[pasoIdx]!.id;

  // Datos personales
  const [nombreCompleto, setNombreCompleto] = useState(usuario?.nombre ?? '');
  const [email, setEmail] = useState(usuario?.email ?? '');
  const [telefono, setTelefono] = useState<Telefono>({ indicativoPaisIso: '', numero: '' });
  const [ubicacion, setUbicacion] = useState<Ubicacion>({
    paisIso: '',
    estadoIso: '',
    ciudad: '',
  });
  const [linkedin, setLinkedin] = useState('');

  // Experiencias
  const [experiencias, setExperiencias] = useState<ExperienciaForm[]>([
    { empresa: '', puesto: '', fechaInicio: '', fechaFin: '', logros: '' },
  ]);

  // Educación
  const [educacion, setEducacion] = useState<EducacionForm[]>([
    { institucion: '', titulo: '', fechaInicio: '', fechaFin: '' },
  ]);

  // Skills
  const [skillNombre, setSkillNombre] = useState('');
  const [skillNivel, setSkillNivel] = useState<NivelHabilidad>('intermedio');
  const [skills, setSkills] = useState<Array<{ nombre: string; nivel: NivelHabilidad }>>([]);

  // Idiomas
  const [idiomaNombre, setIdiomaNombre] = useState('');
  const [idiomaNivel, setIdiomaNivel] = useState<NivelIdioma>('B2');
  const [idiomas, setIdiomas] = useState<Array<{ nombre: string; nivel: NivelIdioma }>>([]);

  // Importación desde PDF/DOCX
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importando, setImportando] = useState(false);
  const [errorImport, setErrorImport] = useState<string | null>(null);
  const [okImport, setOkImport] = useState(false);
  const AUTOSAVE_KEY = 'aplyra_onboarding_draft';

  function aplicarPerfilImportado(p: PerfilImportado): void {
    setNombreCompleto(p.datosPersonales.nombreCompleto);
    setEmail(p.datosPersonales.email);
    setTelefono(telefonoDesdeCadena(p.datosPersonales.telefono));
    setUbicacion(ubicacionDesdeCadena(p.datosPersonales.ubicacion));
    setLinkedin(p.datosPersonales.linkedin ?? '');
    if (p.experiencias.length > 0) {
      setExperiencias(
        p.experiencias.map((e) => ({
          empresa: e.empresa,
          puesto: e.puesto,
          fechaInicio: e.fechaInicio.slice(0, 10),
          fechaFin: e.fechaFin?.slice(0, 10) ?? '',
          logros: e.logros.join('\n'),
        })),
      );
    }
    if (p.educacion.length > 0) {
      setEducacion(
        p.educacion.map((e) => ({
          institucion: e.institucion,
          titulo: e.titulo,
          fechaInicio: e.fechaInicio.slice(0, 10),
          fechaFin: e.fechaFin?.slice(0, 10) ?? '',
        })),
      );
    }
    setSkills(p.habilidades.map((h) => ({ nombre: h.nombre, nivel: h.nivel })));
    setIdiomas(p.idiomas.map((i) => ({ nombre: i.nombre, nivel: i.nivel })));
  }

  async function manejarArchivoImportado(file: File): Promise<void> {
    setErrorImport(null);
    setOkImport(false);
    if (file.size > 5 * 1024 * 1024) {
      setErrorImport('El archivo supera los 5 MB.');
      return;
    }
    setImportando(true);
    try {
      const datos = await importarPerfilDesdeArchivo(file);
      aplicarPerfilImportado(datos);
      setOkImport(true);
    } catch (err) {
      setErrorImport(
        err instanceof Error ? err.message : 'No pudimos procesar el archivo. Intenta otro.',
      );
    } finally {
      setImportando(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // Pre-rellenar si hay borrador local o perfil existente
  useEffect(() => {
    const draftStr = localStorage.getItem(AUTOSAVE_KEY);
    if (draftStr) {
      try {
        const draft = JSON.parse(draftStr);
        setNombreCompleto(draft.nombreCompleto ?? '');
        setEmail(draft.email ?? '');
        setTelefono(draft.telefono ?? { indicativoPaisIso: '', numero: '' });
        setUbicacion(draft.ubicacion ?? { paisIso: '', estadoIso: '', ciudad: '' });
        setLinkedin(draft.linkedin ?? '');
        if (draft.experiencias?.length) setExperiencias(draft.experiencias);
        if (draft.educacion?.length) setEducacion(draft.educacion);
        if (draft.skills?.length) setSkills(draft.skills);
        if (draft.idiomas?.length) setIdiomas(draft.idiomas);
        return; // Usar el borrador local en vez de buscar el servidor
      } catch {
        // Ignorar errores de parseo
      }
    }

    obtenerPerfil()
      .then((p) => {
        if (!p) return;
        setNombreCompleto(p.datosPersonales.nombreCompleto);
        setEmail(p.datosPersonales.email);
        setTelefono(telefonoDesdeCadena(p.datosPersonales.telefono));
        setUbicacion(ubicacionDesdeCadena(p.datosPersonales.ubicacion));
        setLinkedin(p.datosPersonales.linkedin ?? '');
        if (p.experiencias[0]) {
          setExperiencias(
            p.experiencias.map((e) => ({
              empresa: e.empresa,
              puesto: e.puesto,
              fechaInicio: e.fechaInicio.slice(0, 10),
              fechaFin: e.fechaFin?.slice(0, 10) ?? '',
              logros: e.logros.join('\n'),
            })),
          );
        }
        if (p.educacion[0]) {
          setEducacion(
            p.educacion.map((e) => ({
              institucion: e.institucion,
              titulo: e.titulo,
              fechaInicio: e.fechaInicio.slice(0, 10),
              fechaFin: e.fechaFin?.slice(0, 10) ?? '',
            })),
          );
        }
        setSkills([...p.habilidades]);
        setIdiomas([...p.idiomas]);
      })
      .catch(() => null);
  }, []);

  // Guardar borrador automáticamente al cambiar los datos
  useEffect(() => {
    // Evitar guardar un borrador vacío al cargar si no hemos modificado nada
    if (!nombreCompleto && !email && experiencias.length === 1 && !experiencias[0].empresa) return;

    const timer = setTimeout(() => {
      localStorage.setItem(
        AUTOSAVE_KEY,
        JSON.stringify({
          nombreCompleto,
          email,
          telefono,
          ubicacion,
          linkedin,
          experiencias,
          educacion,
          skills,
          idiomas,
        }),
      );
    }, 1500);

    return () => clearTimeout(timer);
  }, [
    nombreCompleto,
    email,
    telefono,
    ubicacion,
    linkedin,
    experiencias,
    educacion,
    skills,
    idiomas,
  ]);

  function puedeAvanzar(): boolean {
    if (paso === 'datos') return nombreCompleto.trim().length >= 2 && email.includes('@');
    if (paso === 'experiencia')
      return experiencias.some((e) => e.empresa.trim() && e.puesto.trim() && e.fechaInicio);
    if (paso === 'educacion')
      return educacion.some((e) => e.institucion.trim() && e.titulo.trim() && e.fechaInicio);
    return true;
  }

  async function guardar(): Promise<void> {
    limpiar();
    setEnviando(true);
    try {
      const expValidas = experiencias.filter((e) => e.empresa.trim() && e.puesto.trim());
      const eduValidas = educacion.filter((e) => e.institucion.trim() && e.titulo.trim());

      const ubicacionStr = ubicacionACadena(ubicacion);
      const telefonoStr = telefonoACadena(telefono);
      const body: GuardarPerfilBody = {
        titulo: 'Perfil profesional',
        datosPersonales: {
          nombreCompleto: nombreCompleto.trim(),
          email: email.trim(),
          telefono: telefonoStr || null,
          ubicacion: ubicacionStr || null,
          linkedin: linkedin.trim() || null,
          github: null,
          portfolio: null,
        },
        experiencias: expValidas.map((e) => ({
          empresa: e.empresa,
          puesto: e.puesto,
          fechaInicio: new Date(e.fechaInicio).toISOString(),
          fechaFin: e.fechaFin ? new Date(e.fechaFin).toISOString() : null,
          logros: e.logros
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
        })),
        educacion: eduValidas.map((e) => ({
          institucion: e.institucion,
          titulo: e.titulo,
          fechaInicio: new Date(e.fechaInicio).toISOString(),
          fechaFin: e.fechaFin ? new Date(e.fechaFin).toISOString() : null,
        })),
        habilidades: skills,
        idiomas,
        certificaciones: [],
      };
      await guardarPerfil(body);
      localStorage.removeItem(AUTOSAVE_KEY);
      const destino = params.get('from') ?? '/dashboard';
      router.push(destino);
    } catch (err) {
      manejar(err);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="min-h-screen bg-surface px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <p className="text-sm font-medium uppercase tracking-wider text-brand">Onboarding</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
            Cuéntanos sobre ti
          </h1>
          <p className="mt-2 text-ink-soft">
            Llenamos esta info <strong>una sola vez</strong>. Después, para cada oferta, la IA la
            adapta automáticamente.
          </p>
        </header>

        {/* Stepper */}
        <ol className="mb-6 flex items-center gap-2">
          {PASOS.map((p, i) => (
            <li key={p.id} className="flex flex-1 items-center gap-2">
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold ${
                  i < pasoIdx
                    ? 'bg-brand text-white'
                    : i === pasoIdx
                      ? 'bg-gold text-brand-ink'
                      : 'bg-surface-strong text-ink-muted'
                }`}
              >
                {i + 1}
              </span>
              <span
                className={`hidden text-xs font-medium md:inline ${
                  i === pasoIdx ? 'text-ink' : 'text-ink-muted'
                }`}
              >
                {p.titulo}
              </span>
              {i < PASOS.length - 1 && (
                <span className="h-px flex-1 bg-surface-strong" aria-hidden />
              )}
            </li>
          ))}
        </ol>

        <Card>
          <CardHeader>
            <CardTitle>{PASOS[pasoIdx]!.titulo}</CardTitle>
            <CardDescription>
              {paso === 'datos' && 'Información básica de contacto.'}
              {paso === 'experiencia' && 'Al menos una experiencia con empresa, puesto y fecha.'}
              {paso === 'educacion' && 'Al menos un título académico o curso formal.'}
              {paso === 'skills' && 'Habilidades técnicas y nivel de idiomas (opcional).'}
              {paso === 'confirmar' && 'Revisa y guarda. Podrás editar cuando quieras.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {paso === 'datos' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-brand/20 bg-brand/5 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-medium text-ink">¿Ya tienes un CV?</p>
                      <p className="text-sm text-ink-soft">
                        Súbelo en PDF o DOCX y la IA pre-rellena este formulario por ti. Después
                        revisas y ajustas.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void manejarArchivoImportado(file);
                        }}
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={importando}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {importando ? 'Procesando…' : 'Subir CV'}
                      </Button>
                    </div>
                  </div>
                  {errorImport && <p className="mt-3 text-sm text-rose-600">{errorImport}</p>}
                  {okImport && !errorImport && (
                    <p className="mt-3 text-sm text-emerald-700">
                      Listo. Revisa los campos y completa lo que falte.
                    </p>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <Label htmlFor="nombre">Nombre completo</Label>
                    <Input
                      id="nombre"
                      value={nombreCompleto}
                      onChange={(e) => setNombreCompleto(e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <PhoneFields valor={telefono} onChange={setTelefono} />
                <LocationFields valor={ubicacion} onChange={setUbicacion} />

                <div>
                  <Label htmlFor="linkedin">LinkedIn (opcional)</Label>
                  <Input
                    id="linkedin"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                  />
                </div>
              </div>
            )}

            {paso === 'experiencia' && (
              <div className="space-y-4">
                {experiencias.map((exp, i) => (
                  <div key={i} className="rounded-xl border border-ink/5 bg-surface-subtle p-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <Label>Empresa</Label>
                        <Input
                          value={exp.empresa}
                          onChange={(e) =>
                            setExperiencias(
                              experiencias.map((x, j) =>
                                j === i ? { ...x, empresa: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Puesto</Label>
                        <Input
                          value={exp.puesto}
                          onChange={(e) =>
                            setExperiencias(
                              experiencias.map((x, j) =>
                                j === i ? { ...x, puesto: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Inicio</Label>
                        <Input
                          type="date"
                          value={exp.fechaInicio}
                          onChange={(e) =>
                            setExperiencias(
                              experiencias.map((x, j) =>
                                j === i ? { ...x, fechaInicio: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Fin (vacío = actual)</Label>
                        <Input
                          type="date"
                          value={exp.fechaFin}
                          onChange={(e) =>
                            setExperiencias(
                              experiencias.map((x, j) =>
                                j === i ? { ...x, fechaFin: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label>Logros (uno por línea)</Label>
                        <Textarea
                          value={exp.logros}
                          onChange={(e) =>
                            setExperiencias(
                              experiencias.map((x, j) =>
                                j === i ? { ...x, logros: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                    </div>
                    {experiencias.length > 1 && (
                      <div className="mt-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExperiencias(experiencias.filter((_, j) => j !== i))}
                        >
                          Quitar
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setExperiencias([
                      ...experiencias,
                      { empresa: '', puesto: '', fechaInicio: '', fechaFin: '', logros: '' },
                    ])
                  }
                >
                  + Agregar experiencia
                </Button>
              </div>
            )}

            {paso === 'educacion' && (
              <div className="space-y-4">
                {educacion.map((edu, i) => (
                  <div key={i} className="rounded-xl border border-ink/5 bg-surface-subtle p-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <Label>Institución</Label>
                        <Input
                          value={edu.institucion}
                          onChange={(e) =>
                            setEducacion(
                              educacion.map((x, j) =>
                                j === i ? { ...x, institucion: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Título</Label>
                        <Input
                          value={edu.titulo}
                          onChange={(e) =>
                            setEducacion(
                              educacion.map((x, j) =>
                                j === i ? { ...x, titulo: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Inicio</Label>
                        <Input
                          type="date"
                          value={edu.fechaInicio}
                          onChange={(e) =>
                            setEducacion(
                              educacion.map((x, j) =>
                                j === i ? { ...x, fechaInicio: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Fin</Label>
                        <Input
                          type="date"
                          value={edu.fechaFin}
                          onChange={(e) =>
                            setEducacion(
                              educacion.map((x, j) =>
                                j === i ? { ...x, fechaFin: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </div>
                    </div>
                    {educacion.length > 1 && (
                      <div className="mt-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEducacion(educacion.filter((_, j) => j !== i))}
                        >
                          Quitar
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setEducacion([
                      ...educacion,
                      { institucion: '', titulo: '', fechaInicio: '', fechaFin: '' },
                    ])
                  }
                >
                  + Agregar estudio
                </Button>
              </div>
            )}

            {paso === 'skills' && (
              <div className="space-y-6">
                <section>
                  <Label>Habilidades</Label>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {skills.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSkills(skills.filter((_, j) => j !== i))}
                      >
                        <Badge tono="info">
                          {s.nombre} ({s.nivel}) ✕
                        </Badge>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Ej: TypeScript"
                      value={skillNombre}
                      onChange={(e) => setSkillNombre(e.target.value)}
                    />
                    <div className="w-44">
                      <Select
                        value={skillNivel}
                        onChange={(e) => setSkillNivel(e.target.value as NivelHabilidad)}
                      >
                        {NIVELES_HABILIDAD.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        if (!skillNombre.trim()) return;
                        setSkills([...skills, { nombre: skillNombre.trim(), nivel: skillNivel }]);
                        setSkillNombre('');
                      }}
                    >
                      Añadir
                    </Button>
                  </div>
                </section>

                <section>
                  <Label>Idiomas</Label>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {idiomas.map((i, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setIdiomas(idiomas.filter((_, j) => j !== idx))}
                      >
                        <Badge tono="gold">
                          {i.nombre} ({i.nivel}) ✕
                        </Badge>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Ej: Inglés"
                      value={idiomaNombre}
                      onChange={(e) => setIdiomaNombre(e.target.value)}
                    />
                    <div className="w-32">
                      <Select
                        value={idiomaNivel}
                        onChange={(e) => setIdiomaNivel(e.target.value as NivelIdioma)}
                      >
                        {NIVELES_IDIOMA.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        if (!idiomaNombre.trim()) return;
                        setIdiomas([
                          ...idiomas,
                          { nombre: idiomaNombre.trim(), nivel: idiomaNivel },
                        ]);
                        setIdiomaNombre('');
                      }}
                    >
                      Añadir
                    </Button>
                  </div>
                </section>
              </div>
            )}

            {paso === 'confirmar' && (
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Datos personales
                  </p>
                  <p className="text-ink">
                    {nombreCompleto} · {email}
                    {telefonoACadena(telefono) && ` · ${telefonoACadena(telefono)}`}
                    {ubicacionACadena(ubicacion) && ` · ${ubicacionACadena(ubicacion)}`}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Experiencias
                  </p>
                  <ul className="mt-1 space-y-1">
                    {experiencias
                      .filter((e) => e.empresa)
                      .map((e, i) => (
                        <li key={i}>
                          {e.puesto} — {e.empresa}
                        </li>
                      ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Educación
                  </p>
                  <ul className="mt-1 space-y-1">
                    {educacion
                      .filter((e) => e.institucion)
                      .map((e, i) => (
                        <li key={i}>
                          {e.titulo} — {e.institucion}
                        </li>
                      ))}
                  </ul>
                </div>
                {skills.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Skills
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {skills.map((s, i) => (
                        <Badge key={i} tono="info">
                          {s.nombre}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
                {error}
              </p>
            )}
          </CardContent>
        </Card>

        <footer className="mt-6 flex items-center justify-between">
          <Button variant="ghost" disabled={pasoIdx === 0} onClick={() => setPasoIdx(pasoIdx - 1)}>
            ← Anterior
          </Button>
          {pasoIdx < PASOS.length - 1 ? (
            <Button disabled={!puedeAvanzar()} onClick={() => setPasoIdx(pasoIdx + 1)}>
              Siguiente →
            </Button>
          ) : (
            <Button variant="gold" disabled={enviando} onClick={() => void guardar()}>
              {enviando ? 'Guardando…' : 'Guardar perfil'}
            </Button>
          )}
        </footer>
      </div>
    </main>
  );
}
