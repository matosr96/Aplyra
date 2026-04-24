'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Skill {
  nombre: string;
  nivel: 'basico' | 'intermedio' | 'avanzado' | 'experto';
}

const NIVELES = ['basico', 'intermedio', 'avanzado', 'experto'] as const;

export default function CrearCurriculumPage() {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [titulo, setTitulo] = useState('CV Backend');
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [ubicacion, setUbicacion] = useState('');

  const [empresa, setEmpresa] = useState('');
  const [puesto, setPuesto] = useState('');
  const [fechaInicio, setFechaInicio] = useState('2022-01-01');
  const [fechaFin, setFechaFin] = useState('');
  const [logros, setLogros] = useState('');

  const [institucion, setInstitucion] = useState('');
  const [tituloEdu, setTituloEdu] = useState('');
  const [eduInicio, setEduInicio] = useState('2018-01-01');
  const [eduFin, setEduFin] = useState('');

  const [skillNombre, setSkillNombre] = useState('');
  const [skillNivel, setSkillNivel] = useState<Skill['nivel']>('intermedio');
  const [skills, setSkills] = useState<Skill[]>([]);

  function agregarSkill(): void {
    if (!skillNombre.trim()) return;
    setSkills([...skills, { nombre: skillNombre.trim(), nivel: skillNivel }]);
    setSkillNombre('');
  }

  function quitarSkill(idx: number): void {
    setSkills(skills.filter((_, i) => i !== idx));
  }

  async function onSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const body = {
        titulo,
        datosPersonales: {
          nombreCompleto,
          email,
          telefono: telefono || null,
          ubicacion: ubicacion || null,
          linkedin: null,
          github: null,
          portfolio: null,
        },
        experiencias: empresa
          ? [
              {
                empresa,
                puesto,
                fechaInicio: new Date(fechaInicio).toISOString(),
                fechaFin: fechaFin ? new Date(fechaFin).toISOString() : null,
                logros: logros
                  .split('\n')
                  .map((l) => l.trim())
                  .filter(Boolean),
              },
            ]
          : [],
        educacion: institucion
          ? [
              {
                institucion,
                titulo: tituloEdu,
                fechaInicio: new Date(eduInicio).toISOString(),
                fechaFin: eduFin ? new Date(eduFin).toISOString() : null,
              },
            ]
          : [],
        habilidades: skills,
        idiomas: [],
        certificaciones: [],
      };
      await api.post('/curriculums', body);
      router.push('/dashboard/curriculums');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <header>
        <p className="text-sm font-medium uppercase tracking-wider text-brand">Nuevo CV</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Crear CV manual
        </h1>
        <p className="mt-2 text-ink-soft">
          Llena al menos los datos personales y una experiencia o educación.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Información general</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Label htmlFor="titulo">Título del CV</Label>
            <Input
              id="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="nombre">Nombre completo</Label>
            <Input
              id="nombre"
              value={nombreCompleto}
              onChange={(e) => setNombreCompleto(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="telefono">Teléfono (opcional)</Label>
            <Input id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="ubicacion">Ubicación (opcional)</Label>
            <Input
              id="ubicacion"
              value={ubicacion}
              onChange={(e) => setUbicacion(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Experiencia (1)</CardTitle>
          <CardDescription>Deja vacío si solo agregarás educación.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="empresa">Empresa</Label>
            <Input id="empresa" value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="puesto">Puesto</Label>
            <Input id="puesto" value={puesto} onChange={(e) => setPuesto(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="fInicio">Fecha de inicio</Label>
            <Input
              id="fInicio"
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="fFin">Fecha de fin (vacío = actual)</Label>
            <Input
              id="fFin"
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="logros">Logros (uno por línea)</Label>
            <Textarea id="logros" value={logros} onChange={(e) => setLogros(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Educación (1)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="inst">Institución</Label>
            <Input id="inst" value={institucion} onChange={(e) => setInstitucion(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="titEdu">Título</Label>
            <Input id="titEdu" value={tituloEdu} onChange={(e) => setTituloEdu(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="eduIn">Fecha de inicio</Label>
            <Input
              id="eduIn"
              type="date"
              value={eduInicio}
              onChange={(e) => setEduInicio(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="eduFn">Fecha de fin</Label>
            <Input
              id="eduFn"
              type="date"
              value={eduFin}
              onChange={(e) => setEduFin(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Habilidades</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {skills.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => quitarSkill(i)}
                title="Quitar"
                className="inline-flex"
              >
                <Badge tono="info">
                  {s.nombre} ({s.nivel}) ✕
                </Badge>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Nombre (ej: TypeScript)"
              value={skillNombre}
              onChange={(e) => setSkillNombre(e.target.value)}
            />
            <select
              value={skillNivel}
              onChange={(e) => setSkillNivel(e.target.value as Skill['nivel'])}
              className="rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-ink shadow-inner-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            >
              {NIVELES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <Button type="button" variant="outline" onClick={agregarSkill}>
              Añadir
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" disabled={enviando}>
          {enviando ? 'Guardando…' : 'Crear CV'}
        </Button>
      </div>
    </form>
  );
}
