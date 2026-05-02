'use client';

import { useEffect, useMemo, useState } from 'react';
import { Country, State, City } from 'country-state-city';
import { Label } from '@/components/ui/input';
import { Combobox } from '@/components/ui/combobox';

export interface Ubicacion {
  paisIso: string; // 'CO'
  estadoIso: string; // 'BOL'
  ciudad: string; // 'Cartagena'
}

interface Props {
  valor: Ubicacion;
  onChange(valor: Ubicacion): void;
}

const PRIORIDAD = ['CO', 'MX', 'AR', 'CL', 'PE', 'EC', 'VE', 'ES', 'US'];

export function ubicacionACadena(u: Ubicacion): string {
  if (!u.paisIso) return '';
  const pais = Country.getCountryByCode(u.paisIso);
  if (!u.ciudad && !u.estadoIso) return pais?.name ?? '';
  const estado = u.estadoIso ? State.getStateByCodeAndCountry(u.estadoIso, u.paisIso) : null;
  return [u.ciudad, estado?.name, pais?.name].filter(Boolean).join(', ');
}

export function ubicacionDesdeCadena(s: string | null | undefined): Ubicacion {
  if (!s) return { paisIso: '', estadoIso: '', ciudad: '' };
  const partes = s.split(',').map((p) => p.trim());
  // Buscar el país comparando el último segmento contra los nombres conocidos
  const nombrePais = partes[partes.length - 1] ?? '';
  const pais = Country.getAllCountries().find(
    (c) => c.name.toLowerCase() === nombrePais.toLowerCase(),
  );
  if (!pais) return { paisIso: '', estadoIso: '', ciudad: '' };
  const nombreEstado = partes.length >= 2 ? partes[partes.length - 2] : '';
  const estado = nombreEstado
    ? State.getStatesOfCountry(pais.isoCode).find(
        (e) => e.name.toLowerCase() === nombreEstado!.toLowerCase(),
      )
    : null;
  const ciudad = partes.length >= 3 ? (partes[0] ?? '') : '';
  return { paisIso: pais.isoCode, estadoIso: estado?.isoCode ?? '', ciudad };
}

export function LocationFields({ valor, onChange }: Props) {
  const paises = useMemo(() => {
    const todos = Country.getAllCountries();
    const prioritarios = PRIORIDAD.map((iso) => todos.find((c) => c.isoCode === iso)).filter(
      (c): c is NonNullable<typeof c> => Boolean(c),
    );
    const resto = todos
      .filter((c) => !PRIORIDAD.includes(c.isoCode))
      .sort((a, b) => a.name.localeCompare(b.name));
    return [...prioritarios, ...resto];
  }, []);

  const paisesOptions = useMemo(() => {
    return paises.map((c) => ({
      value: c.isoCode,
      label: `${PRIORIDAD.includes(c.isoCode) ? '★ ' : ''}${c.name}`,
    }));
  }, [paises]);

  const estados = useMemo(
    () => (valor.paisIso ? State.getStatesOfCountry(valor.paisIso) : []),
    [valor.paisIso],
  );

  const estadosOptions = useMemo(() => {
    return estados.map((s) => ({
      value: s.isoCode,
      label: s.name,
    }));
  }, [estados]);

  const ciudadesCalculadas = useMemo(
    () =>
      valor.paisIso && valor.estadoIso ? City.getCitiesOfState(valor.paisIso, valor.estadoIso) : [],
    [valor.paisIso, valor.estadoIso],
  );

  const ciudadesOptions = useMemo(() => {
    return ciudadesCalculadas.map((c) => ({
      value: c.name,
      label: c.name,
    }));
  }, [ciudadesCalculadas]);

  const [ciudadLibre, setCiudadLibre] = useState(false);

  useEffect(() => {
    setCiudadLibre(ciudadesCalculadas.length === 0);
  }, [ciudadesCalculadas.length]);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div>
        <Label>País</Label>
        <Combobox
          options={paisesOptions}
          value={valor.paisIso}
          onChange={(val) => onChange({ paisIso: val, estadoIso: '', ciudad: '' })}
          placeholder="Selecciona país…"
        />
      </div>

      <div>
        <Label>Departamento / Estado</Label>
        <Combobox
          options={estadosOptions}
          value={valor.estadoIso}
          onChange={(val) => onChange({ ...valor, estadoIso: val, ciudad: '' })}
          disabled={!valor.paisIso || estados.length === 0}
          placeholder={estados.length === 0 ? 'No aplica' : 'Selecciona estado…'}
          emptyText="No hay estados disponibles"
        />
      </div>

      <div>
        <Label>Ciudad</Label>
        {ciudadLibre || ciudadesCalculadas.length === 0 ? (
          <input
            type="text"
            value={valor.ciudad}
            onChange={(e) => onChange({ ...valor, ciudad: e.target.value })}
            placeholder={valor.estadoIso ? 'Escribe tu ciudad' : 'Selecciona estado primero'}
            disabled={!valor.estadoIso && estados.length > 0}
            className="w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink shadow-inner-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60"
          />
        ) : (
          <Combobox
            options={ciudadesOptions}
            value={valor.ciudad}
            onChange={(val) => onChange({ ...valor, ciudad: val })}
            placeholder="Selecciona ciudad…"
            emptyText="No hay ciudades"
          />
        )}
      </div>
    </div>
  );
}
