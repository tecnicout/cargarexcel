import { Request, Response } from 'express';
import { uploadService } from '../services/uploadService';
import { generateExcelTemplate } from '../utils/excelProcessor';
import { ApiResponse } from '../types/schemas';

export class UploadController {

  /**
   * Vista previa del archivo Excel
   */  async previewExcel(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        const response: ApiResponse = {
          success: false,
          message: 'No se proporcionó archivo',
          errors: ['Debe seleccionar un archivo Excel para previsualizar']
        };
        res.status(400).json(response);
        return;
      }

      const result = await uploadService.previewExcelFile(req.file);

      const response: ApiResponse = {
        success: true,
        message: 'Vista previa generada exitosamente',
        data: result
      };

      res.json(response);
    } catch (error) {
      console.error('Error en previewExcel:', error);
      
      const response: ApiResponse = {
        success: false,
        message: 'Error al procesar archivo',
        errors: [error instanceof Error ? error.message : 'Error desconocido al procesar el archivo']
      };

      res.status(500).json(response);
    }
  }
  /**
   * Cargar archivo Excel
   */
  async uploadExcel(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        const response: ApiResponse = {
          success: false,
          message: 'No se proporcionó archivo',
          errors: ['Debe seleccionar un archivo Excel para cargar']
        };
        res.status(400).json(response);
        return;
      }

      const result = await uploadService.processExcelUpload(req.file);

      const response: ApiResponse = {
        success: result.success,
        message: result.message,
        data: {
          success: result.success,
          message: result.message,
          summary: {
            total: result.results?.totalRecords || 0,
            saved: result.results?.successfulRecords || 0,
            errors: result.results?.failedRecords || 0
          },
          batchId: result.batchId
        }
      };

      res.status(result.success ? 200 : 400).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al procesar archivo Excel',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Descargar plantilla Excel
   */
  async downloadTemplate(req: Request, res: Response): Promise<void> {
    try {
      const templateBuffer = generateExcelTemplate();

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=plantilla_empleados.xlsx');
      res.setHeader('Content-Length', templateBuffer.length);

      res.send(templateBuffer);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al generar plantilla',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Obtener información de un batch de carga
   */
  async getUploadBatch(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'ID de batch inválido',
          errors: ['El ID debe ser un número válido']
        };
        res.status(400).json(response);
        return;
      }

      const batch = await uploadService.getUploadBatch(id);

      if (!batch) {
        const response: ApiResponse = {
          success: false,
          message: 'Batch no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Batch encontrado',
        data: batch
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al obtener batch',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Listar batches de carga
   */
  async getUploadBatches(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await uploadService.getUploadBatches(page, limit);

      const response: ApiResponse = {
        success: true,
        message: 'Batches obtenidos exitosamente',
        data: result.batches,
        pagination: result.pagination
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al obtener batches',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Obtener estadísticas de cargas
   */
  async getUploadStatistics(req: Request, res: Response): Promise<void> {
    try {
      const statistics = await uploadService.getUploadStatistics();

      const response: ApiResponse = {
        success: true,
        message: 'Estadísticas obtenidas exitosamente',
        data: statistics
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al obtener estadísticas',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Reintentar batch fallido
   */
  async retryFailedBatch(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'ID de batch inválido',
          errors: ['El ID debe ser un número válido']
        };
        res.status(400).json(response);
        return;
      }

      const batch = await uploadService.retryFailedBatch(id);

      const response: ApiResponse = {
        success: true,
        message: 'Batch marcado para reintento',
        data: batch
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al reintentar batch',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(400).json(response);
    }
  }
}

export const uploadController = new UploadController();
