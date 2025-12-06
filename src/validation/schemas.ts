import { z } from 'zod';

export const tenantSchemas = {
  create: z.object({
    name: z.string().min(1, 'name is required'),
    code: z.string().min(1, 'code is required'),
  }),
  assignUser: z.object({
    userId: z.string(),
  }),
};

export const userSchemas = {
  login: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
  register: z.object({
    email: z.string().email(),
    password: z.string().min(6),
    tenantId: z.string().optional(),
    role: z.enum(['admin', 'viewer']).optional(),
  }),
  create: z.object({
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['admin', 'viewer']),
    tenantId: z.string().optional(),
  }),
  update: z
    .object({
      email: z.string().email().optional(),
      password: z.string().min(6).optional(),
      role: z.enum(['admin', 'viewer']).optional(),
      tenantId: z.string().optional(),
    })
    .refine((val) => val.email || val.password || val.role, {
      message: 'At least one field (email, password, role) must be provided',
    }),
};

export const hmiSchemas = {
  create: z.object({
    name: z.string().min(1),
    apiKey: z.string().min(1),
    location: z.string().optional(),
  }),
};

export const measurementSchemas = {
  ingest: z
    .object({
      timestamp: z.union([z.string(), z.date()]).optional(),
      inverter: z.record(z.any()).optional(),
      grid: z.record(z.any()).optional(),
      generator: z.record(z.any()).optional(),
    })
    .refine((data) => data.inverter || data.grid || data.generator, {
      message: 'At least one of inverter, grid, or generator is required',
      path: ['inverter', 'grid', 'generator'],
    }),
  query: z.object({
    hmiId: z.string().optional(),
    limit: z.coerce.number().int().positive().max(1000).optional(),
  }),
};
