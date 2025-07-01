import { z } from 'zod';

// Esquema de validación para empleado
export const EmployeeSchema = z.object({
  documentNumber: z.string()
    .min(6, 'El número de documento debe tener al menos 6 caracteres')
    .max(20, 'El número de documento no puede exceder 20 caracteres')
    .regex(/^[0-9A-Za-z-]+$/, 'El número de documento solo puede contener números, letras y guiones'),
  
  fullName: z.string()
    .min(2, 'El nombre completo debe tener al menos 2 caracteres')
    .max(100, 'El nombre completo no puede exceder 100 caracteres')
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, 'El nombre solo puede contener letras y espacios'),
  
  company: z.string()
    .min(2, 'El nombre de la empresa debe tener al menos 2 caracteres')
    .max(100, 'El nombre de la empresa no puede exceder 100 caracteres'),
  
  currentPosition: z.string()
    .min(2, 'El cargo debe tener al menos 2 caracteres')
    .max(100, 'El cargo no puede exceder 100 caracteres'),
    startDate: z.string()
    .refine((date: string) => !isNaN(Date.parse(date)), 'Fecha de ingreso inválida')
    .transform((date: string) => new Date(date)),
  
  phoneNumber: z.string()
    .regex(/^[0-9+\-\s()]+$/, 'El número de teléfono contiene caracteres inválidos')
    .min(7, 'El número de teléfono debe tener al menos 7 dígitos')
    .max(20, 'El número de teléfono no puede exceder 20 caracteres'),
  
  email: z.string()
    .email('Formato de correo electrónico inválido')
    .max(100, 'El correo electrónico no puede exceder 100 caracteres')
    .toLowerCase()
});

// Esquema para actualización de empleado (todos los campos opcionales excepto ID)
export const UpdateEmployeeSchema = EmployeeSchema.partial();

// Esquema para historial de trabajo
export const JobHistorySchema = z.object({
  position: z.string()
    .min(2, 'El cargo debe tener al menos 2 caracteres')
    .max(100, 'El cargo no puede exceder 100 caracteres'),
  
  company: z.string()
    .min(2, 'El nombre de la empresa debe tener al menos 2 caracteres')
    .max(100, 'El nombre de la empresa no puede exceder 100 caracteres')
    .optional(),
    startDate: z.string()
    .refine((date: string) => !isNaN(Date.parse(date)), 'Fecha de inicio inválida')
    .transform((date: string) => new Date(date)),
  
  endDate: z.string()
    .refine((date: string) => !isNaN(Date.parse(date)), 'Fecha de fin inválida')
    .transform((date: string) => new Date(date))
    .optional(),
  
  description: z.string()
    .max(500, 'La descripción no puede exceder 500 caracteres')
    .optional()
});

// Esquema para parámetros de consulta
export const EmployeeQuerySchema = z.object({  page: z.string().regex(/^\d+$/).transform(Number).optional().default("1").transform(Number),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default("10").transform(Number),
  search: z.string().optional(),
  company: z.string().optional(),
  position: z.string().optional(),
  sortBy: z.enum(['createdAt', 'fullName', 'company', 'startDate']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc')
});

// Tipos TypeScript derivados de los esquemas
export type Employee = z.infer<typeof EmployeeSchema>;
export type UpdateEmployee = z.infer<typeof UpdateEmployeeSchema>;
export type JobHistory = z.infer<typeof JobHistorySchema>;
export type EmployeeQuery = z.infer<typeof EmployeeQuerySchema>;

// Esquemas para respuestas de API
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.any().optional(),
  errors: z.array(z.string()).optional(),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number()
  }).optional()
});

export type ApiResponse = z.infer<typeof ApiResponseSchema>;

// Esquema para validación de archivo Excel
export const ExcelFileSchema = z.object({
  fieldname: z.string(),
  originalname: z.string().regex(/\.(xlsx|xls)$/i, 'Solo se permiten archivos Excel (.xlsx, .xls)'),
  encoding: z.string(),
  mimetype: z.enum([
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel'
  ]),
  size: z.number().max(5 * 1024 * 1024, 'El archivo no puede exceder 5MB'),
  buffer: z.any() // Buffer type will be validated at runtime
});

export type ExcelFile = z.infer<typeof ExcelFileSchema>;
