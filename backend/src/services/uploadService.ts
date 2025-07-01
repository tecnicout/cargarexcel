import { PrismaClient } from '@prisma/client';
import { processExcelFile, ProcessingResult } from '../utils/excelProcessor';
import { employeeService } from './employeeService';

const prisma = new PrismaClient();

export class UploadService {
  /**
   * Vista previa del archivo Excel
   */
  async previewExcelFile(file: Express.Multer.File): Promise<{
    preview: {
      headers: string[];
      data: any[][];
      totalRows: number;
    };
    validation: {
      isValid: boolean;
      errors: string[];
      warnings: string[];
    };
    employees: any[];
    statistics?: {
      totalRows: number;
      validRows: number;
      invalidRows: number;
      processingRate: number;
    };
  }> {
    try {
      // Procesar archivo Excel
      const processingResult: ProcessingResult = await processExcelFile(file.buffer);      // Obtener los primeros datos para la vista previa
      const previewData = processingResult.rawData?.slice(0, 10) || []; // Solo primeras 10 filas
      const headers = processingResult.headers || ['Nombre', 'Apellido', 'Email', 'Posición', 'Departamento', 'Salario', 'Fecha Contrato'];// Validación
      const validation = {
        isValid: processingResult.success && processingResult.data.length > 0,
        errors: this.formatDetailedErrors(processingResult.errors),
        warnings: [] as string[]
      };

      // Agregar información de estadísticas al validation
      const stats = {
        totalRows: processingResult.totalRecords,
        validRows: processingResult.successfulRecords,
        invalidRows: processingResult.failedRecords,
        processingRate: processingResult.totalRecords > 0 ? 
          Math.round((processingResult.successfulRecords / processingResult.totalRecords) * 100) : 0
      };

      // Agregar advertencias
      if (processingResult.data.length === 0) {
        validation.warnings.push('No se encontraron registros válidos en el archivo');
      }
      
      if (processingResult.totalRecords > 1000) {
        validation.warnings.push(`El archivo contiene ${processingResult.totalRecords} registros. El procesamiento puede tardar varios minutos.`);
      }

      if (processingResult.failedRecords > 0 && processingResult.successfulRecords > 0) {
        validation.warnings.push(`Se encontraron ${processingResult.failedRecords} filas con errores que serán omitidas. ${processingResult.successfulRecords} filas serán procesadas.`);
      }      return {
        preview: {
          headers,
          data: previewData,
          totalRows: processingResult.totalRecords
        },
        validation,
        employees: processingResult.data.slice(0, 50), // Enviar hasta 50 empleados para la vista previa
        statistics: stats // Agregar estadísticas detalladas
      };} catch (error) {
      console.error('Error en previewExcelFile:', error);
      
      return {
        preview: {
          headers: [],
          data: [],
          totalRows: 0
        },
        validation: {
          isValid: false,
          errors: [
            'Error al procesar el archivo:',
            error instanceof Error ? error.message : 'Error desconocido',
            '',
            '💡 Verifica que:',
            '• El archivo sea un Excel válido (.xlsx o .xls)',
            '• El archivo no esté corrupto',
            '• El archivo tenga al menos una fila de encabezados',
            '• Los nombres de las columnas coincidan con los requeridos'
          ],
          warnings: []
        },
        employees: []
      };
    }
  }

  /**
   * Procesar carga de archivo Excel
   */
  async processExcelUpload(file: Express.Multer.File): Promise<{
    success: boolean;
    message: string;
    batchId?: number;
    results?: {
      totalRecords: number;
      successfulRecords: number;
      failedRecords: number;
      errors: any[];
    };
  }> {
    let uploadBatch: any;

    try {
      // Crear registro de carga
      uploadBatch = await prisma.uploadBatch.create({
        data: {
          fileName: file.originalname,
          fileSize: file.size,
          totalRecords: 0,
          successfulRecords: 0,
          failedRecords: 0,
          status: 'PENDING'
        }
      });

      // Procesar archivo Excel
      const processingResult: ProcessingResult = await processExcelFile(file.buffer);

      // Actualizar información del batch
      await prisma.uploadBatch.update({
        where: { id: uploadBatch.id },
        data: {
          totalRecords: processingResult.totalRecords,
          errorLog: processingResult.errors.length > 0 ? JSON.stringify(processingResult.errors) : null
        }
      });

      if (!processingResult.success || processingResult.data.length === 0) {
        await prisma.uploadBatch.update({
          where: { id: uploadBatch.id },
          data: {
            status: 'FAILED',
            processedAt: new Date(),
            failedRecords: processingResult.totalRecords
          }
        });

        return {
          success: false,
          message: 'Error al procesar el archivo Excel',
          batchId: uploadBatch.id,
          results: {
            totalRecords: processingResult.totalRecords,
            successfulRecords: 0,
            failedRecords: processingResult.failedRecords,
            errors: processingResult.errors
          }
        };
      }

      // Crear empleados en la base de datos
      const { successful, failed } = await employeeService.createMultipleEmployees(
        processingResult.data,
        uploadBatch.id
      );

      // Actualizar estadísticas del batch
      const finalStatus = failed.length === 0 ? 'COMPLETED' : 
                         successful.length === 0 ? 'FAILED' : 'PARTIAL';

      await prisma.uploadBatch.update({
        where: { id: uploadBatch.id },
        data: {
          status: finalStatus,
          successfulRecords: successful.length,
          failedRecords: failed.length,
          processedAt: new Date(),          errorLog: JSON.stringify([
            ...processingResult.errors, 
            ...failed.map(f => ({
              message: f.error,
              data: f.employee
            }))
          ])
        }
      });

      return {
        success: finalStatus !== 'FAILED',
        message: finalStatus === 'COMPLETED' ? 
          'Archivo procesado exitosamente' :
          finalStatus === 'PARTIAL' ?
          'Archivo procesado con algunos errores' :
          'Error al procesar el archivo',
        batchId: uploadBatch.id,
        results: {
          totalRecords: processingResult.totalRecords,
          successfulRecords: successful.length,
          failedRecords: failed.length + processingResult.failedRecords,
          errors: [
            ...processingResult.errors,
            ...failed.map(f => ({
              message: f.error,
              data: f.employee
            }))
          ]
        }
      };

    } catch (error) {
      // Si hay un error y se creó el batch, marcarlo como fallido
      if (uploadBatch) {
        await prisma.uploadBatch.update({
          where: { id: uploadBatch.id },
          data: {
            status: 'FAILED',
            processedAt: new Date(),            errorLog: JSON.stringify([{
              message: error instanceof Error ? error.message : 'Error desconocido'
            }])
          }
        });
      }

      throw error;
    }
  }

  /**
   * Obtener información de un batch de carga
   */
  async getUploadBatch(id: number): Promise<any | null> {
    return await prisma.uploadBatch.findUnique({
      where: { id },
      include: {
        employees: {
          select: {
            id: true,
            employeeCode: true,
            fullName: true,
            documentNumber: true,
            email: true
          }
        }
      }
    });
  }

  /**
   * Listar batches de carga con paginación
   */
  async getUploadBatches(page: number = 1, limit: number = 10): Promise<{
    batches: any[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const skip = (page - 1) * limit;

    const total = await prisma.uploadBatch.count();

    const batches = await prisma.uploadBatch.findMany({
      include: {
        _count: {
          select: { employees: true }
        }
      },
      orderBy: { uploadedAt: 'desc' },
      skip,
      take: limit
    });

    return {
      batches,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Obtener estadísticas de cargas
   */
  async getUploadStatistics(): Promise<{
    totalUploads: number;
    successfulUploads: number;
    failedUploads: number;
    partialUploads: number;
    totalEmployeesFromUploads: number;
  }> {
    const totalUploads = await prisma.uploadBatch.count();

    const successfulUploads = await prisma.uploadBatch.count({
      where: { status: 'COMPLETED' }
    });

    const failedUploads = await prisma.uploadBatch.count({
      where: { status: 'FAILED' }
    });

    const partialUploads = await prisma.uploadBatch.count({
      where: { status: 'PARTIAL' }
    });

    const totalEmployeesFromUploads = await prisma.employee.count({
      where: {
        uploadBatchId: { not: null }
      }
    });

    return {
      totalUploads,
      successfulUploads,
      failedUploads,
      partialUploads,
      totalEmployeesFromUploads
    };
  }

  /**
   * Reintentear procesamiento de un batch fallido
   */
  async retryFailedBatch(id: number): Promise<any> {
    const batch = await prisma.uploadBatch.findUnique({
      where: { id }
    });

    if (!batch) {
      throw new Error('Batch no encontrado');
    }

    if (batch.status !== 'FAILED') {
      throw new Error('Solo se pueden reintentar batches fallidos');
    }

    // Aquí se podría implementar la lógica para reintentar el procesamiento
    // Por ahora, solo actualizamos el estado a PENDING
    return await prisma.uploadBatch.update({
      where: { id },
      data: {
        status: 'PENDING',
        processedAt: null,
        errorLog: null
      }
    });
  }
  /**
   * Formatear errores con detalles específicos
   */
  private formatDetailedErrors(errors: any[]): string[] {
    return errors.map(error => {
      // Si el error ya tiene formato detallado del procesador, devolverlo tal como está
      if (error.message && error.message.includes('Fila ') && error.message.includes(' - ')) {
        return error.message;
      }
      
      // Formateo básico para errores simples
      const rowText = error.row !== undefined ? `Fila ${error.row + 1}` : 'Error general';
      const fieldText = error.field && error.field !== 'general' && error.field !== 'multiple' 
        ? ` - Campo "${error.field}"` 
        : '';
      
      return `${rowText}${fieldText}: ${error.message || 'Error desconocido'}`;
    });
  }
}

export const uploadService = new UploadService();
