import * as XLSX from 'xlsx';
import { Employee, EmployeeSchema } from '../types/schemas';

// Configuración de columnas esperadas en el Excel
export const EXCEL_COLUMNS = {
  documentNumber: 'documento_identidad',
  fullName: 'nombre_completo', 
  company: 'empresa',
  currentPosition: 'cargo_actual',
  startDate: 'fecha_ingreso',
  phoneNumber: 'celular',
  email: 'correo'
} as const;

// Mapeo de nombres de columnas en español a inglés
export const COLUMN_MAPPING: { [key: string]: keyof typeof EXCEL_COLUMNS } = {
  'documento_identidad': 'documentNumber',
  'numero_documento': 'documentNumber',
  'cedula': 'documentNumber',
  'documento': 'documentNumber',
  'nombre_completo': 'fullName',
  'nombre': 'fullName',
  'empleado': 'fullName',
  'empresa': 'company',
  'compania': 'company',
  'organizacion': 'company',
  'cargo_actual': 'currentPosition',
  'cargo': 'currentPosition',
  'posicion': 'currentPosition',
  'puesto': 'currentPosition',
  'fecha_ingreso': 'startDate',
  'fecha_inicio': 'startDate',
  'ingreso': 'startDate',
  'celular': 'phoneNumber',
  'telefono': 'phoneNumber',
  'movil': 'phoneNumber',
  'correo': 'email',
  'email': 'email',
  'correo_electronico': 'email'
};

// Interfaz para resultado de procesamiento
export interface ProcessingResult {
  success: boolean;
  data: Employee[];
  errors: ProcessingError[];
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
  headers?: string[];
  rawData?: any[][];
}

export interface ProcessingError {
  row: number;
  field?: string;
  message: string;
  data?: any;
}

/**
 * Procesa un archivo Excel y extrae los datos de empleados
 */
export async function processExcelFile(buffer: any): Promise<ProcessingResult> {
  try {
    // Leer el archivo Excel
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    
    if (!sheetName) {
      return {
        success: false,
        data: [],
        errors: [{ row: 0, message: 'El archivo Excel no contiene hojas de trabajo' }],
        totalRecords: 0,
        successfulRecords: 0,
        failedRecords: 1
      };
    }

    const worksheet = workbook.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    if (rawData.length < 2) {
      return {
        success: false,
        data: [],
        errors: [{ row: 0, message: 'El archivo debe contener al menos una fila de encabezados y una fila de datos' }],
        totalRecords: 0,
        successfulRecords: 0,
        failedRecords: 1
      };
    }

    // Extraer encabezados y normalizar
    const headers = (rawData[0] as string[]).map(header => 
      header ? header.toString().toLowerCase().trim().replace(/\s+/g, '_') : ''
    );    // Validar que existan las columnas requeridas
    const missingColumns = validateRequiredColumns(headers);
    if (missingColumns.length > 0) {
      const errorMessage = [
        `❌ Faltan columnas requeridas: ${missingColumns.join(', ')}`,
        '',
        '📋 Columnas encontradas en tu archivo:',
        `• ${headers.filter(h => h).join(', ') || 'Ninguna columna válida encontrada'}`,
        '',
        '✅ Columnas requeridas:',
        `• ${Object.values(EXCEL_COLUMNS).join(', ')}`,
        '',
        '💡 Solución:',
        '• Descarga la plantilla Excel desde el botón correspondiente',
        '• Asegúrate de usar exactamente los nombres de columnas de la plantilla',
        '• No modifiques los encabezados de la primera fila'
      ].join('\n');

      return {
        success: false,
        data: [],
        errors: [{
          row: 0,
          message: errorMessage
        }],
        totalRecords: 0,
        successfulRecords: 0,
        failedRecords: 1,
        headers,
        rawData: []
      };
    }

    // Procesar filas de datos
    const dataRows = rawData.slice(1) as any[][];
    const result: ProcessingResult = {
      success: true,
      data: [],
      errors: [],
      totalRecords: dataRows.length,
      successfulRecords: 0,
      failedRecords: 0
    };

    for (let i = 0; i < dataRows.length; i++) {
      const rowIndex = i + 2; // +2 porque empezamos desde la fila 2 (después de headers)
      const row = dataRows[i];      try {
        // Convertir fila a objeto empleado
        const employeeData = rowToEmployee(headers, row);
        
        // Validar datos usando Zod
        const validatedEmployee = EmployeeSchema.parse(employeeData);
        
        result.data.push(validatedEmployee);
        result.successfulRecords++;
        
      } catch (error) {        result.failedRecords++;
        
        if (error instanceof Error) {
          // Si es un error de Zod, intentar extraer información específica del campo
          if (error.name === 'ZodError') {
            const zodError = error as any;
            if (zodError.errors && zodError.errors.length > 0) {
              // Procesar todos los errores de validación de la fila
              const rowErrors = zodError.errors.map((fieldError: any) => {
                const fieldName = fieldError.path?.[0] || 'campo_desconocido';
                const received = fieldError.received;
                const expectedType = fieldError.expected;
                const actualValue = row[headers.indexOf(fieldName)] || received;
                
                let errorMessage = fieldError.message;
                
                // Mejorar mensajes específicos
                if (errorMessage.includes('Expected string, received number')) {
                  errorMessage = `Campo "${fieldName}": Se esperaba texto pero se recibió número "${actualValue}". Formatear como texto en Excel.`;
                } else if (errorMessage.includes('Expected string, received')) {
                  errorMessage = `Campo "${fieldName}": Se esperaba texto pero se recibió "${actualValue}". Verificar formato.`;
                } else if (errorMessage.includes('Invalid email')) {
                  errorMessage = `Campo "${fieldName}": Email inválido "${actualValue}". Verificar formato (ejemplo@dominio.com).`;
                } else if (errorMessage.includes('Required')) {
                  errorMessage = `Campo "${fieldName}": Es obligatorio pero está vacío.`;
                } else {
                  errorMessage = `Campo "${fieldName}": ${errorMessage} (valor recibido: "${actualValue}")`;
                }
                
                return `• ${errorMessage}`;
              }).join('\n');
              
              result.errors.push({
                row: rowIndex,
                field: 'multiple',
                message: `Fila ${rowIndex + 1} - Errores de validación:\n${rowErrors}`,
                data: row
              });
            } else {
              result.errors.push({
                row: rowIndex,
                field: 'general',
                message: `Fila ${rowIndex + 1}: ${error.message}`,
                data: row
              });
            }
          } else {
            result.errors.push({
              row: rowIndex,
              field: 'general',
              message: `Fila ${rowIndex + 1}: ${error.message}`,
              data: row
            });
          }
        } else {
          result.errors.push({
            row: rowIndex,
            field: 'general',
            message: `Fila ${rowIndex + 1}: Error desconocido al procesar la fila`,
            data: row
          });
        }
      }
    }    // Determinar si el procesamiento fue exitoso
    result.success = result.failedRecords === 0;

    // Agregar datos de vista previa
    result.headers = headers;
    result.rawData = dataRows;

    return result;

  } catch (error) {
    return {
      success: false,
      data: [],
      errors: [{
        row: 0,
        message: error instanceof Error ? error.message : 'Error al procesar el archivo Excel'
      }],
      totalRecords: 0,
      successfulRecords: 0,
      failedRecords: 1
    };
  }
}

/**
 * Valida que existan las columnas requeridas en el Excel
 */
function validateRequiredColumns(headers: string[]): string[] {
  const requiredColumns = Object.values(EXCEL_COLUMNS);
  const missingColumns: string[] = [];

  for (const requiredColumn of requiredColumns) {    const found = headers.some(header => {
      const mappedColumn = COLUMN_MAPPING[header];
      return mappedColumn && Object.values(EXCEL_COLUMNS).includes(EXCEL_COLUMNS[mappedColumn]);
    });

    if (!found) {
      missingColumns.push(requiredColumn);
    }
  }

  return missingColumns;
}

/**
 * Convierte una fila del Excel a un objeto Employee
 */
function rowToEmployee(headers: string[], row: any[]): Employee {
  const employeeData: any = {};
  const requiredFields = Object.keys(EXCEL_COLUMNS);

  headers.forEach((header, index) => {
    const mappedField = COLUMN_MAPPING[header];
    if (mappedField && row[index] !== undefined && row[index] !== null && row[index] !== '') {
      let value = row[index];      try {
        // Convertir a string si no es undefined, null o vacío
        if (value !== undefined && value !== null && value !== '') {
          // Procesamiento especial para fechas
          if (mappedField === 'startDate') {
            value = processExcelDate(value);
          }
          // Procesamiento especial para números de teléfono
          else if (mappedField === 'phoneNumber') {
            value = processPhoneNumber(value);
          }
          // Procesamiento especial para emails
          else if (mappedField === 'email') {
            value = processEmail(value);
          }
          // Para documentNumber y otros campos de texto, convertir a string
          else if (mappedField === 'documentNumber' || mappedField === 'fullName' || 
                   mappedField === 'company' || mappedField === 'currentPosition') {
            value = String(value).trim();
          }
          // Procesamiento general para texto
          else if (typeof value === 'string') {
            value = value.trim();
          }
          // Convertir números a string para campos de texto
          else if (typeof value === 'number' && 
                   (mappedField === 'documentNumber' || mappedField === 'fullName' || 
                    mappedField === 'company' || mappedField === 'currentPosition')) {
            value = String(value);
          }
        }

        employeeData[mappedField] = value;
      } catch (fieldError) {
        throw new Error(`Error en campo '${header}': ${fieldError instanceof Error ? fieldError.message : 'Valor inválido'}`);
      }
    }
  });

  // Verificar campos obligatorios faltantes
  const missingFields = requiredFields.filter(field => !employeeData[field]);
  if (missingFields.length > 0) {
    throw new Error(`Campos obligatorios faltantes: ${missingFields.join(', ')}`);
  }

  return employeeData;
}

/**
 * Procesa fechas de Excel que pueden venir en diferentes formatos
 */
function processExcelDate(value: any): string {
  if (value instanceof Date) {
    return value.toISOString().split('T')[0];
  }

  if (typeof value === 'number') {
    // Excel almacena fechas como números seriales
    const date = XLSX.SSF.parse_date_code(value);
    if (date) {
      const excelDate = new Date(date.y, date.m - 1, date.d);
      return excelDate.toISOString().split('T')[0];
    }
  }

  if (typeof value === 'string') {
    // Intentar parsear diferentes formatos de fecha
    const dateFormats = [
      /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
      /^\d{2}\/\d{2}\/\d{4}$/, // DD/MM/YYYY
      /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY
    ];

    for (const format of dateFormats) {
      if (format.test(value)) {
        const parsed = new Date(value);
        if (!isNaN(parsed.getTime())) {
          return parsed.toISOString().split('T')[0];
        }
      }
    }
  }

  throw new Error(`Formato de fecha inválido: ${value}`);
}

/**
 * Procesa números de teléfono eliminando caracteres no numéricos innecesarios
 */
function processPhoneNumber(value: any): string {
  if (typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'string') {
    // Mantener números, espacios, paréntesis, guiones y el signo +
    return value.replace(/[^\d\s()\-+]/g, '').trim();
  }

  // Convertir cualquier otro tipo a string
  return String(value || '');
}

/**
 * Procesa emails normalizándolos a minúsculas
 */
function processEmail(value: any): string {
  if (typeof value === 'string') {
    return value.toLowerCase().trim();
  }

  // Convertir cualquier otro tipo a string y luego a minúsculas
  return String(value || '').toLowerCase().trim();
}

/**
 * Genera una plantilla de Excel para descarga
 */
export function generateExcelTemplate(): any {
  const headers = [
    'documento_identidad',
    'nombre_completo',
    'empresa',
    'cargo_actual',
    'fecha_ingreso',
    'celular',
    'correo'
  ];

  const exampleData = [
    [
      '12345678',
      'Juan Pérez García',
      'TechCorp S.A.S',
      'Desarrollador Senior',
      '2023-01-15',
      '3001234567',
      'juan.perez@techcorp.com'
    ],
    [
      '87654321',
      'María López Rodríguez',
      'InnovateSA',
      'Analista de Sistemas',
      '2022-11-20',
      '3007654321',
      'maria.lopez@innovatesa.com'
    ]
  ];

  const worksheetData = [headers, ...exampleData];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  // Ajustar ancho de columnas
  const columnWidths = [
    { wch: 20 }, // documento_identidad
    { wch: 30 }, // nombre_completo
    { wch: 25 }, // empresa
    { wch: 25 }, // cargo_actual
    { wch: 15 }, // fecha_ingreso
    { wch: 15 }, // celular
    { wch: 30 }  // correo
  ];
  worksheet['!cols'] = columnWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Empleados');

  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}
