'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useApiError } from '@/hooks/useApiError';
import { obtenerPerfil, guardarPerfil, type GuardarPerfilBody } from '@/lib/perfil';
import type { PerfilDTO } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea, Label } from '@/components/ui/input';
import { Linkedin, Edit2, Trash2, Plus } from 'lucide-react';

function formatPeriodo(inicio: string, fin: string | null): string {
  const f = (iso: string) => {
    const d = new Date(iso);
    return `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  };
  return `${f(inicio)} – ${fin ? f(fin) : 'actual'}`;
}

export default function PerfilPage() {
  const [perfil, setPerfil] = useState<PerfilDTO | null>(null);
  const { error, manejar } = useApiError();
  const [guardando, setGuardando] = useState(false);

  // Estados de edición
  const [editandoExp, setEditandoExp] = useState<number | 'new' | null>(null);
  const [editandoEdu, setEditandoEdu] = useState<number | 'new' | null>(null);

  // Formularios temporales
  const [expDraft, setExpDraft] = useState<Record<string, string>>({});
  const [eduDraft, setEduDraft] = useState<Record<string, string>>({});

  const cargarPerfil = useCallback(() => {
    obtenerPerfil().then(setPerfil).catch(manejar);
  }, [manejar]);

  useEffect(() => {
    cargarPerfil();
  }, [cargarPerfil]);

  async function guardarCambios(nuevoPerfil: PerfilDTO) {
    setGuardando(true);
    try {
      const body: GuardarPerfilBody = {
        titulo: nuevoPerfil.titulo,
        datosPersonales: nuevoPerfil.datosPersonales,
        experiencias: nuevoPerfil.experiencias.map((e) => ({
          ...e,
          fechaInicio: e.fechaInicio,
          fechaFin: e.fechaFin,
        })),
        educacion: nuevoPerfil.educacion.map((e) => ({
          ...e,
          fechaInicio: e.fechaInicio,
          fechaFin: e.fechaFin,
        })),
        habilidades: nuevoPerfil.habilidades,
        idiomas: nuevoPerfil.idiomas,
        certificaciones: nuevoPerfil.certificaciones,
      };
      await guardarPerfil(body);
      setPerfil(nuevoPerfil);
    } catch (err) {
      manejar(err);
    } finally {
      setGuardando(false);
      setEditandoExp(null);
      setEditandoEdu(null);
    }
  }

  function eliminarExperiencia(index: number) {
    if (!perfil) return;
    const nuevasExp = [...perfil.experiencias];
    nuevasExp.splice(index, 1);
    guardarCambios({ ...perfil, experiencias: nuevasExp });
  }

  function eliminarEducacion(index: number) {
    if (!perfil) return;
    const nuevasEdu = [...perfil.educacion];
    nuevasEdu.splice(index, 1);
    guardarCambios({ ...perfil, educacion: nuevasEdu });
  }

  function iniciarEdicionExp(exp: unknown, index: number | 'new') {
    setEditandoExp(index);
    const e = exp as Record<string, unknown>;
    setExpDraft({
      empresa: (e?.empresa as string) ?? '',
      puesto: (e?.puesto as string) ?? '',
      fechaInicio: e?.fechaInicio ? (e.fechaInicio as string).slice(0, 10) : '',
      fechaFin: e?.fechaFin ? (e.fechaFin as string).slice(0, 10) : '',
      logros: (e?.logros as string[])?.join('\n') ?? '',
    });
  }

  function iniciarEdicionEdu(edu: unknown, index: number | 'new') {
    setEditandoEdu(index);
    const e = edu as Record<string, unknown>;
    setEduDraft({
      institucion: (e?.institucion as string) ?? '',
      titulo: (e?.titulo as string) ?? '',
      fechaInicio: e?.fechaInicio ? (e.fechaInicio as string).slice(0, 10) : '',
      fechaFin: e?.fechaFin ? (e.fechaFin as string).slice(0, 10) : '',
    });
  }

  function guardarExpDraft() {
    if (!perfil) return;
    if (!expDraft.empresa || !expDraft.puesto || !expDraft.fechaInicio) return;

    const logroArr = expDraft.logros
      .split('\n')
      .map((l: string) => l.trim())
      .filter(Boolean);
    const nuevaExp = {
      empresa: expDraft.empresa,
      puesto: expDraft.puesto,
      fechaInicio: new Date(expDraft.fechaInicio).toISOString(),
      fechaFin: expDraft.fechaFin ? new Date(expDraft.fechaFin).toISOString() : null,
      logros: logroArr,
    };

    const nuevas = [...perfil.experiencias];
    if (editandoExp === 'new') {
      nuevas.push(nuevaExp);
    } else if (typeof editandoExp === 'number') {
      nuevas[editandoExp] = nuevaExp;
    }

    guardarCambios({ ...perfil, experiencias: nuevas });
  }

  function guardarEduDraft() {
    if (!perfil) return;
    if (!eduDraft.institucion || !eduDraft.titulo || !eduDraft.fechaInicio) return;

    const nuevaEdu = {
      institucion: eduDraft.institucion,
      titulo: eduDraft.titulo,
      fechaInicio: new Date(eduDraft.fechaInicio).toISOString(),
      fechaFin: eduDraft.fechaFin ? new Date(eduDraft.fechaFin).toISOString() : null,
    };

    const nuevas = [...perfil.educacion];
    if (editandoEdu === 'new') {
      nuevas.push(nuevaEdu);
    } else if (typeof editandoEdu === 'number') {
      nuevas[editandoEdu] = nuevaEdu;
    }

    guardarCambios({ ...perfil, educacion: nuevas });
  }

  if (!perfil && !error) {
    return <p className="text-sm text-ink-muted">Cargando…</p>;
  }

  if (!perfil) {
    return (
      <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
        {error}
      </p>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-brand">Mi perfil base</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-ink">
            {perfil.datosPersonales.nombreCompleto}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
            <span>{perfil.datosPersonales.email}</span>
            {perfil.datosPersonales.telefono && (
              <>
                <span className="text-ink-muted">•</span>
                <span>{perfil.datosPersonales.telefono}</span>
              </>
            )}
            {perfil.datosPersonales.ubicacion && (
              <>
                <span className="text-ink-muted">•</span>
                <span>{perfil.datosPersonales.ubicacion}</span>
              </>
            )}
          </div>

          {perfil.datosPersonales.linkedin && (
            <div className="mt-4">
              <a
                href={
                  perfil.datosPersonales.linkedin.startsWith('http')
                    ? perfil.datosPersonales.linkedin
                    : `https://${perfil.datosPersonales.linkedin}`
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#0A66C2]/10 px-4 py-1.5 text-sm font-medium text-[#0A66C2] transition-colors hover:bg-[#0A66C2]/20"
              >
                <Linkedin className="h-4 w-4" />
                LinkedIn
              </a>
            </div>
          )}
        </div>
        <Link href="/onboarding?from=/dashboard/perfil">
          <Button variant="outline" className="w-full md:w-auto">
            Asistente completo
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle>Experiencia Profesional</CardTitle>
            <CardDescription>{perfil.experiencias.length} posiciones registradas</CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => iniciarEdicionExp(null, 'new')}
            disabled={editandoExp !== null}
          >
            <Plus className="mr-1 h-4 w-4" /> Añadir
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {perfil.experiencias.map((e, i) => (
            <article
              key={i}
              className="group relative border-b border-ink/5 pb-5 last:border-b-0 last:pb-0"
            >
              {editandoExp === i ? (
                <div className="space-y-4 rounded-lg bg-surface-subtle p-4 ring-1 ring-brand/20">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <Label>Empresa</Label>
                      <Input
                        value={expDraft.empresa}
                        onChange={(ev) => setExpDraft({ ...expDraft, empresa: ev.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Puesto</Label>
                      <Input
                        value={expDraft.puesto}
                        onChange={(ev) => setExpDraft({ ...expDraft, puesto: ev.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Inicio</Label>
                      <Input
                        type="date"
                        value={expDraft.fechaInicio}
                        onChange={(ev) =>
                          setExpDraft({ ...expDraft, fechaInicio: ev.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Fin (vacío = actual)</Label>
                      <Input
                        type="date"
                        value={expDraft.fechaFin}
                        onChange={(ev) => setExpDraft({ ...expDraft, fechaFin: ev.target.value })}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Logros (uno por línea)</Label>
                      <Textarea
                        value={expDraft.logros}
                        onChange={(ev) => setExpDraft({ ...expDraft, logros: ev.target.value })}
                        className="min-h-[100px]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditandoExp(null)}>
                      Cancelar
                    </Button>
                    <Button size="sm" onClick={guardarExpDraft} disabled={guardando}>
                      Guardar
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <header className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-ink text-lg">{e.puesto}</h3>
                      <p className="text-brand-deep font-medium">{e.empresa}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xs font-medium uppercase tracking-wider text-ink-muted bg-surface-strong px-2 py-1 rounded-md">
                        {formatPeriodo(e.fechaInicio, e.fechaFin)}
                      </span>
                      <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => iniciarEdicionExp(e, i)}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          onClick={() => eliminarExperiencia(i)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </header>
                  {e.logros.length > 0 && (
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
                      {e.logros.map((l, j) => (
                        <li key={j}>{l}</li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </article>
          ))}

          {editandoExp === 'new' && (
            <div className="space-y-4 rounded-lg bg-surface-subtle p-4 ring-1 ring-brand/20">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <Label>Empresa</Label>
                  <Input
                    value={expDraft.empresa}
                    onChange={(ev) => setExpDraft({ ...expDraft, empresa: ev.target.value })}
                  />
                </div>
                <div>
                  <Label>Puesto</Label>
                  <Input
                    value={expDraft.puesto}
                    onChange={(ev) => setExpDraft({ ...expDraft, puesto: ev.target.value })}
                  />
                </div>
                <div>
                  <Label>Inicio</Label>
                  <Input
                    type="date"
                    value={expDraft.fechaInicio}
                    onChange={(ev) => setExpDraft({ ...expDraft, fechaInicio: ev.target.value })}
                  />
                </div>
                <div>
                  <Label>Fin (vacío = actual)</Label>
                  <Input
                    type="date"
                    value={expDraft.fechaFin}
                    onChange={(ev) => setExpDraft({ ...expDraft, fechaFin: ev.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Logros (uno por línea)</Label>
                  <Textarea
                    value={expDraft.logros}
                    onChange={(ev) => setExpDraft({ ...expDraft, logros: ev.target.value })}
                    className="min-h-[100px]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="ghost" size="sm" onClick={() => setEditandoExp(null)}>
                  Cancelar
                </Button>
                <Button size="sm" onClick={guardarExpDraft} disabled={guardando}>
                  Guardar
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle>Educación</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => iniciarEdicionEdu(null, 'new')}
            disabled={editandoEdu !== null}
          >
            <Plus className="mr-1 h-4 w-4" /> Añadir
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          {perfil.educacion.map((e, i) => (
            <article
              key={i}
              className="group relative border-b border-ink/5 pb-4 last:border-b-0 last:pb-0"
            >
              {editandoEdu === i ? (
                <div className="space-y-4 rounded-lg bg-surface-subtle p-4 ring-1 ring-brand/20">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <Label>Institución</Label>
                      <Input
                        value={eduDraft.institucion}
                        onChange={(ev) =>
                          setEduDraft({ ...eduDraft, institucion: ev.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Título</Label>
                      <Input
                        value={eduDraft.titulo}
                        onChange={(ev) => setEduDraft({ ...eduDraft, titulo: ev.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Inicio</Label>
                      <Input
                        type="date"
                        value={eduDraft.fechaInicio}
                        onChange={(ev) =>
                          setEduDraft({ ...eduDraft, fechaInicio: ev.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Fin</Label>
                      <Input
                        type="date"
                        value={eduDraft.fechaFin}
                        onChange={(ev) => setEduDraft({ ...eduDraft, fechaFin: ev.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditandoEdu(null)}>
                      Cancelar
                    </Button>
                    <Button size="sm" onClick={guardarEduDraft} disabled={guardando}>
                      Guardar
                    </Button>
                  </div>
                </div>
              ) : (
                <header className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-ink text-lg">{e.titulo}</h3>
                    <p className="text-sm text-ink-soft">{e.institucion}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs text-ink-muted">
                      {formatPeriodo(e.fechaInicio, e.fechaFin)}
                    </span>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => iniciarEdicionEdu(e, i)}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                        onClick={() => eliminarEducacion(i)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </header>
              )}
            </article>
          ))}

          {editandoEdu === 'new' && (
            <div className="space-y-4 rounded-lg bg-surface-subtle p-4 ring-1 ring-brand/20">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <Label>Institución</Label>
                  <Input
                    value={eduDraft.institucion}
                    onChange={(ev) => setEduDraft({ ...eduDraft, institucion: ev.target.value })}
                  />
                </div>
                <div>
                  <Label>Título</Label>
                  <Input
                    value={eduDraft.titulo}
                    onChange={(ev) => setEduDraft({ ...eduDraft, titulo: ev.target.value })}
                  />
                </div>
                <div>
                  <Label>Inicio</Label>
                  <Input
                    type="date"
                    value={eduDraft.fechaInicio}
                    onChange={(ev) => setEduDraft({ ...eduDraft, fechaInicio: ev.target.value })}
                  />
                </div>
                <div>
                  <Label>Fin</Label>
                  <Input
                    type="date"
                    value={eduDraft.fechaFin}
                    onChange={(ev) => setEduDraft({ ...eduDraft, fechaFin: ev.target.value })}
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="ghost" size="sm" onClick={() => setEditandoEdu(null)}>
                  Cancelar
                </Button>
                <Button size="sm" onClick={guardarEduDraft} disabled={guardando}>
                  Guardar
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {(perfil.habilidades.length > 0 || perfil.idiomas.length > 0) && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Habilidades e idiomas</CardTitle>
            <Link href="/onboarding?from=/dashboard/perfil">
              <Button variant="ghost" size="sm">
                <Edit2 className="mr-1 h-3.5 w-3.5" /> Editar
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-6 pt-2">
            {perfil.habilidades.length > 0 && (
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Skills
                </p>
                <div className="flex flex-wrap gap-2">
                  {perfil.habilidades.map((s, i) => (
                    <Badge key={i} tono="info" className="px-3 py-1">
                      <span className="font-medium">{s.nombre}</span>
                      <span className="ml-2 opacity-60 font-normal">{s.nivel}</span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {perfil.idiomas.length > 0 && (
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Idiomas
                </p>
                <div className="flex flex-wrap gap-2">
                  {perfil.idiomas.map((i, idx) => (
                    <Badge key={idx} tono="gold" className="px-3 py-1">
                      <span className="font-medium">{i.nombre}</span>
                      <span className="ml-2 opacity-60 font-normal">{i.nivel}</span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
