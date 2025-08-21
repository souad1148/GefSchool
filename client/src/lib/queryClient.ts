import { QueryClient, QueryFunctionContext } from "@tanstack/react-query";
import { getAuthToken, clearAuthToken } from "./auth";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:3001";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    // Si 401, nettoyer le token et rediriger vers login
    if (res.status === 401) {
      clearAuthToken();
      window.location.href = '/login';
      return;
    }
    
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown,
): Promise<Response> {
  
  // Construction intelligente des headers
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Ajouter automatiquement le token d'authentification si disponible
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${url}`, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";

export const getQueryFn = <T>({ on401: unauthorizedBehavior }: { on401: UnauthorizedBehavior }) =>
  async ({ queryKey }: QueryFunctionContext) => {
    
    const headers: Record<string, string> = {};
    
    // Ajouter le token d'authentification
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const res = await fetch(`${API_BASE}${queryKey.join("/")}`, {
      credentials: "include",
      headers,
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      clearAuthToken();
      return null;
    }

    await throwIfResNotOk(res);
    return res.json() as Promise<T>;
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});