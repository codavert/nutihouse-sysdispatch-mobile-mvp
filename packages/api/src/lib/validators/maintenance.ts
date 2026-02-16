import { z } from "zod";

export const createMaintenanceSchema = z.object({
  category: z.enum([
    "PLUMBING",
    "ELECTRICAL",
    "HEATING",
    "APPLIANCE",
    "STRUCTURAL",
    "PEST_CONTROL",
    "OTHER",
  ]),
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  images: z.array(z.string().url()).max(5).default([]),
});

export type CreateMaintenanceInput = z.infer<typeof createMaintenanceSchema>;
