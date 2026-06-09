const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem("auth-token");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return parsed?.state?.token ?? null;
    } catch {
      return null;
    }
  }
  return null;
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit & { requireAuth?: boolean },
): Promise<T> {
  const { requireAuth, ...init } = options ?? {};
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(
      (error as { message?: string }).message ?? "Erro na requisição",
    );
  }

  return res.json();
}
