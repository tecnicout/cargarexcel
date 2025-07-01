import api, { handleApiError } from './api';
import { UploadBatch, ApiResponse, UploadStatistics } from '../types';

export class UploadService {
  /**
   * Vista previa del archivo Excel
   */
  async previewExcel(formData: FormData): Promise<ApiResponse<{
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
  }>> {
    try {
      const response = await api.post('/upload/preview', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Cargar archivo Excel
   */
  async uploadExcel(formData: FormData): Promise<ApiResponse<{
    success: boolean;
    message: string;
    summary: {
      total: number;
      saved: number;
      errors: number;
    };
    batchId: number;
  }>> {
    try {
      const response = await api.post('/upload/excel', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 segundos para archivos grandes
      });

      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Descargar plantilla Excel
   */
  async downloadTemplate(): Promise<void> {
    try {
      const response = await api.get('/upload/template', {
        responseType: 'blob'
      });

      // Crear URL para el archivo descargado
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'plantilla_empleados.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al descargar plantilla:', error);
      throw new Error('Error al descargar la plantilla');
    }
  }

  /**
   * Obtener información de un batch
   */
  async getUploadBatch(id: number): Promise<ApiResponse<UploadBatch>> {
    try {
      const response = await api.get(`/upload/batches/${id}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Listar batches de carga
   */
  async getUploadBatches(page: number = 1, limit: number = 10): Promise<ApiResponse<UploadBatch[]>> {
    try {
      const response = await api.get(`/upload/batches?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Obtener estadísticas de cargas
   */
  async getUploadStatistics(): Promise<ApiResponse<UploadStatistics>> {
    try {
      const response = await api.get('/upload/batches/statistics');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Reintentar batch fallido
   */
  async retryFailedBatch(id: number): Promise<ApiResponse<UploadBatch>> {
    try {
      const response = await api.post(`/upload/batches/${id}/retry`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Validar archivo antes de subir
   */
  validateFile(file: File): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Verificar tipo de archivo
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];

    if (!allowedTypes.includes(file.type)) {
      errors.push('Solo se permiten archivos Excel (.xlsx, .xls)');
    }

    // Verificar extensión como backup
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls')) {
      errors.push('El archivo debe tener extensión .xlsx o .xls');
    }

    // Verificar tamaño (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      errors.push('El archivo no puede exceder 5MB');
    }

    // Verificar que no esté vacío
    if (file.size === 0) {
      errors.push('El archivo está vacío');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Formatear tamaño de archivo
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Obtener información del archivo
   */
  getFileInfo(file: File) {
    return {
      name: file.name,
      size: this.formatFileSize(file.size),
      sizeBytes: file.size,
      type: file.type,
      lastModified: new Date(file.lastModified),
    };
  }
}

export const uploadService = new UploadService();
