import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

// Parse helper to log validation errors if they occur
function parseWithLogging<T>(schema: any, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useBotStats() {
  return useQuery({
    queryKey: [api.stats.get.path],
    queryFn: async () => {
      const res = await fetch(api.stats.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch bot stats");
      const data = await res.json();
      return parseWithLogging(api.stats.get.responses[200], data, "stats.get");
    },
  });
}

export function useBotAdmins() {
  return useQuery({
    queryKey: [api.admins.list.path],
    queryFn: async () => {
      const res = await fetch(api.admins.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch bot admins");
      const data = await res.json();
      return parseWithLogging(api.admins.list.responses[200], data, "admins.list");
    },
  });
}
