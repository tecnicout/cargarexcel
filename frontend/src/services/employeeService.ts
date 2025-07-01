import api, { handleApiError } from './api';
import { Employee, EmployeeFormData, JobHistoryFormData, ApiResponse, EmployeeFilters, EmployeeStatistics, JobHistory } from '../types';

export class EmployeeService {
  
  /**
   * Crear nuevo empleado
   */
  async createEmployee(employeeData: EmployeeFormData): Promise<ApiResponse<Employee>> {
    try {
      const response = await api.post('/employees', employeeData);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Obtener empleado por ID
   */
  async getEmployeeById(id: number): Promise<ApiResponse<Employee>> {
    try {
      const response = await api.get(`/employees/${id}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Obtener empleado por código
   */
  async getEmployeeByCode(code: string): Promise<ApiResponse<Employee>> {
    try {
      const response = await api.get(`/employees/code/${code}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }
  /**
   * Listar empleados con paginación
   */
  async getEmployees(page: number = 1, limit: number = 10, filters: EmployeeFilters = {}): Promise<ApiResponse<Employee[]>> {
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });

      const response = await api.get(`/employees?${params.toString()}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Buscar empleados
   */
  async searchEmployees(searchTerm: string, page: number = 1, limit: number = 10): Promise<ApiResponse<Employee[]>> {
    try {
      const params = new URLSearchParams();
      params.append('search', searchTerm);
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      const response = await api.get(`/employees?${params.toString()}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Actualizar empleado
   */
  async updateEmployee(id: number, employeeData: Partial<EmployeeFormData>): Promise<ApiResponse<Employee>> {
    try {
      const response = await api.put(`/employees/${id}`, employeeData);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Eliminar empleado
   */
  async deleteEmployee(id: number): Promise<ApiResponse> {
    try {
      const response = await api.delete(`/employees/${id}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Agregar entrada al historial laboral
   */
  async addJobHistory(employeeId: number, jobHistoryData: JobHistoryFormData): Promise<ApiResponse<JobHistory>> {
    try {
      const response = await api.post(`/employees/${employeeId}/job-history`, jobHistoryData);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Obtener historial laboral de un empleado
   */
  async getJobHistory(employeeId: number): Promise<ApiResponse<JobHistory[]>> {
    try {
      const response = await api.get(`/employees/${employeeId}/job-history`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Obtener estadísticas de empleados
   */
  async getStatistics(): Promise<ApiResponse<EmployeeStatistics>> {
    try {
      const response = await api.get('/employees/statistics');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }
  /**
   * Obtener empleados por empresa
   */
  async getEmployeesByCompany(company: string): Promise<ApiResponse<Employee[]>> {
    try {
      const response = await api.get(`/employees?company=${encodeURIComponent(company)}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }

  /**
   * Obtener empleados por cargo
   */
  async getEmployeesByPosition(position: string): Promise<ApiResponse<Employee[]>> {
    try {
      const response = await api.get(`/employees?position=${encodeURIComponent(position)}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }
}

export const employeeService = new EmployeeService();
