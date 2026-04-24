'use client';

import { useEffect, useRef, useState } from 'react';

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleAccountsId {
  initialize(opts: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode?: 'popup' | 'redirect';
    auto_select?: boolean;
  }): void;
  renderButton(
    parent: HTMLElement,
    opts: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'small' | 'medium' | 'large';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      width?: number;
      locale?: string;
    },
  ): void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: GoogleAccountsId;
      };
    };
  }
}

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

interface Props {
  onCredencial(idToken: string): void;
  text?: 'continue_with' | 'signin_with' | 'signup_with';
}

export function GoogleSignInButton({ onCredencial, text = 'continue_with' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [scriptListo, setScriptListo] = useState(
    typeof window !== 'undefined' && Boolean(window.google),
  );
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (scriptListo || typeof window === 'undefined') return;
    if (window.google) {
      setScriptListo(true);
      return;
    }
    const existente = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (existente) {
      existente.addEventListener('load', () => setScriptListo(true), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptListo(true);
    document.head.appendChild(script);
  }, [scriptListo]);

  useEffect(() => {
    if (!scriptListo || !ref.current || !clientId || !window.google) return;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => onCredencial(response.credential),
    });
    ref.current.innerHTML = '';
    window.google.accounts.id.renderButton(ref.current, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text,
      shape: 'rectangular',
      width: 320,
    });
  }, [scriptListo, clientId, onCredencial, text]);

  if (!clientId) {
    return (
      <p className="text-xs text-neutral-500">
        Google sign-in no configurado (falta <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code>).
      </p>
    );
  }

  return <div ref={ref} className="flex justify-center" />;
}
