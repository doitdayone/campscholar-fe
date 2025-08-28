'use client';

import { useEffect, useState } from 'react';
import Forbidden from '../../common/forbidden';

interface Props {
  children: React.ReactNode;
  allow: string[];
}

function decodeJWT(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const jsonPayload = atob(base64Url);
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function getCookie(name: string) {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
}

export default function RoleProtectedLayout({ children, allow }: Props) {
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const token = getCookie('_access_token');
    if (!token) {
      setAuthorized(false);
      return;
    }

    const payload = decodeJWT(token);
    const scope: string[] = payload?.scope || [];

    const hasRole = (role: string) =>
      scope.some((s) => s.toLowerCase().startsWith(role.toLowerCase()));

    const isAllowed = allow.some((role) => hasRole(role));
    setAuthorized(isAllowed);
  }, []);

  if (authorized === null) return null; // hoặc loading
  if (authorized === false) return <Forbidden />;
  return <>{children}</>;
}
