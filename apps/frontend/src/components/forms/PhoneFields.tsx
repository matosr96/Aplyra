'use client';

import { useMemo } from 'react';
import { Country } from 'country-state-city';
import { Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

export interface Telefono {
  indicativoPaisIso: string; // 'CO'
  numero: string; // '300 1234567'
}

interface Props {
  valor: Telefono;
  onChange(valor: Telefono): void;
}

const PRIORIDAD = ['CO', 'MX', 'AR', 'CL', 'PE', 'EC', 'VE', 'ES', 'US'];

interface PaisConIndicativo {
  isoCode: string;
  name: string;
  phonecode: string;
}

function indicativoFormat(p: PaisConIndicativo): string {
  return p.phonecode.startsWith('+') ? p.phonecode : `+${p.phonecode}`;
}

export function telefonoACadena(t: Telefono): string {
  if (!t.numero.trim()) return '';
  if (!t.indicativoPaisIso) return t.numero.trim();
  const pais = Country.getCountryByCode(t.indicativoPaisIso) as PaisConIndicativo | undefined;
  return pais ? `${indicativoFormat(pais)} ${t.numero.trim()}` : t.numero.trim();
}

export function telefonoDesdeCadena(s: string | null | undefined): Telefono {
  if (!s) return { indicativoPaisIso: '', numero: '' };
  const match = /^\+(\d{1,4})\s*(.*)$/.exec(s.trim());
  if (!match) return { indicativoPaisIso: '', numero: s.trim() };
  const code = match[1]!;
  const rest = match[2] ?? '';
  const pais = Country.getAllCountries().find(
    (c) => (c as unknown as PaisConIndicativo).phonecode.replace('+', '') === code,
  );
  return { indicativoPaisIso: pais?.isoCode ?? '', numero: rest.trim() };
}

export function PhoneFields({ valor, onChange }: Props) {
  const paises = useMemo(() => {
    const todos = Country.getAllCountries() as unknown as PaisConIndicativo[];
    const prioritarios = PRIORIDAD.map((iso) => todos.find((c) => c.isoCode === iso)).filter(
      (c): c is PaisConIndicativo => Boolean(c),
    );
    const resto = todos
      .filter((c) => !PRIORIDAD.includes(c.isoCode))
      .sort((a, b) => a.name.localeCompare(b.name));
    return [...prioritarios, ...resto];
  }, []);

  return (
    <div>
      <Label>Teléfono</Label>
      <div className="flex gap-2">
        <div className="w-40">
          <Select
            value={valor.indicativoPaisIso}
            onChange={(e) => onChange({ ...valor, indicativoPaisIso: e.target.value })}
          >
            <option value="">Indicativo</option>
            {paises.map((p) => (
              <option key={p.isoCode} value={p.isoCode}>
                {indicativoFormat(p)} {p.name}
              </option>
            ))}
          </Select>
        </div>
        <input
          type="tel"
          value={valor.numero}
          onChange={(e) => onChange({ ...valor, numero: e.target.value })}
          placeholder="300 1234567"
          className="flex-1 rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink shadow-inner-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>
    </div>
  );
}
