'use client';

import { useEffect, useMemo, useState } from 'react';
import { Country, State, City } from 'country-state-city';
import { Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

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

  const estados = useMemo(
    () => (valor.paisIso ? State.getStatesOfCountry(valor.paisIso) : []),
    [valor.paisIso],
  );

  const ciudadesCalculadas = useMemo(
    () =>
      valor.paisIso && valor.estadoIso ? City.getCitiesOfState(valor.paisIso, valor.estadoIso) : [],
    [valor.paisIso, valor.estadoIso],
  );

  const [ciudadLibre, setCiudadLibre] = useState(false);

  useEffect(() => {
    setCiudadLibre(ciudadesCalculadas.length === 0);
  }, [ciudadesCalculadas.length]);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div>
        <Label>País</Label>
        <Select
          value={valor.paisIso}
          onChange={(e) => onChange({ paisIso: e.target.value, estadoIso: '', ciudad: '' })}
        >
          <option value="">Selecciona…</option>
          {paises.map((c, i) => (
            <option key={c.isoCode} value={c.isoCode}>
              {PRIORIDAD.includes(c.isoCode) ? '★ ' : ''}
              {c.name}
              {i === PRIORIDAD.length - 1 ? '' : ''}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label>Departamento / Estado</Label>
        <Select
          value={valor.estadoIso}
          onChange={(e) => onChange({ ...valor, estadoIso: e.target.value, ciudad: '' })}
          disabled={!valor.paisIso || estados.length === 0}
        >
          <option value="">{estados.length === 0 ? 'No aplica' : 'Selecciona…'}</option>
          {estados.map((s) => (
            <option key={s.isoCode} value={s.isoCode}>
              {s.name}
            </option>
          ))}
        </Select>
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
          <Select
            value={valor.ciudad}
            onChange={(e) => onChange({ ...valor, ciudad: e.target.value })}
          >
            <option value="">Selecciona…</option>
            {ciudadesCalculadas.map((c) => (
              <option key={`${c.name}-${c.latitude}`} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      </div>
    </div>
  );
}
