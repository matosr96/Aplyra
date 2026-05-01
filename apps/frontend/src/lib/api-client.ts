const TOKEN_KEY = 'aplyra:token';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
    mensaje: string,
    readonly detalles?: unknown,
  ) {
    super(mensaje);
    this.name = 'ApiError';
  }
}

export class ApiClient {
  constructor(private readonly baseURL: string) {}

  obtenerToken(): string | null {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(TOKEN_KEY);
  }

  guardarToken(token: string | null): void {
    if (typeof window === 'undefined') return;
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  }

  async request<T>(
    method: string,
    path: string,
    opciones: { body?: unknown; auth?: boolean; binary?: boolean } = {},
  ): Promise<T> {
    const headers: Record<string, string> = {};
    if (opciones.body !== undefined) headers['Content-Type'] = 'application/json';
    if (opciones.auth ?? true) {
      const token = this.obtenerToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    const init: RequestInit = { method, headers };
    if (opciones.body !== undefined) init.body = JSON.stringify(opciones.body);
    const response = await fetch(`${this.baseURL}${path}`, init);

    if (opciones.binary) {
      if (!response.ok) await this.lanzarError(response);
      return (await response.blob()) as T;
    }

    if (response.status === 204) return undefined as T;

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const err = (
        data as { error?: { codigo?: string; mensaje?: string; detalles?: unknown } } | null
      )?.error;
      throw new ApiError(
        response.status,
        err?.codigo ?? 'UNKNOWN',
        err?.mensaje ?? `Error ${response.status}`,
        err?.detalles,
      );
    }
    return data as T;
  }

  private async lanzarError(response: Response): Promise<never> {
    const data = await response.json().catch(() => null);
    const err = (data as { error?: { codigo?: string; mensaje?: string } } | null)?.error;
    throw new ApiError(
      response.status,
      err?.codigo ?? 'UNKNOWN',
      err?.mensaje ?? `Error ${response.status}`,
    );
  }

  get<T>(path: string, auth = true): Promise<T> {
    return this.request<T>('GET', path, { auth });
  }

  post<T>(path: string, body?: unknown, auth = true): Promise<T> {
    return this.request<T>('POST', path, { body, auth });
  }

  delete<T>(path: string, auth = true): Promise<T> {
    return this.request<T>('DELETE', path, { auth });
  }

  getBlob(path: string): Promise<Blob> {
    return this.request<Blob>('GET', path, { auth: true, binary: true });
  }

  async postMultipart<T>(path: string, formData: FormData): Promise<T> {
    const headers: Record<string, string> = {};
    const token = this.obtenerToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${this.baseURL}${path}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (response.status === 204) return undefined as T;

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const err = (
        data as { error?: { codigo?: string; mensaje?: string; detalles?: unknown } } | null
      )?.error;
      throw new ApiError(
        response.status,
        err?.codigo ?? 'UNKNOWN',
        err?.mensaje ?? `Error ${response.status}`,
        err?.detalles,
      );
    }
    return data as T;
  }
}

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api/v1';
export const api = new ApiClient(baseURL);
