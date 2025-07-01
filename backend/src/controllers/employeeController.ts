import { Request, Response } from 'express';
import { employeeService } from '../services/employeeService';
import { EmployeeSchema, UpdateEmployeeSchema, JobHistorySchema, EmployeeQuerySchema } from '../types/schemas';
import { ApiResponse } from '../types/schemas';

export class EmployeeController {

  /**
   * Crear nuevo empleado
   */
  async createEmployee(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = EmployeeSchema.parse(req.body);
      const employee = await employeeService.createEmployee(validatedData);

      const response: ApiResponse = {
        success: true,
        message: 'Empleado creado exitosamente',
        data: employee
      };

      res.status(201).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al crear empleado',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(400).json(response);
    }
  }

  /**
   * Obtener empleado por ID
   */
  async getEmployeeById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'ID de empleado inválido',
          errors: ['El ID debe ser un número válido']
        };
        res.status(400).json(response);
        return;
      }

      const employee = await employeeService.getEmployeeById(id);

      if (!employee) {
        const response: ApiResponse = {
          success: false,
          message: 'Empleado no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Empleado encontrado',
        data: employee
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al obtener empleado',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Obtener empleado por código
   */
  async getEmployeeByCode(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.params;
      const employee = await employeeService.getEmployeeByCode(code);

      if (!employee) {
        const response: ApiResponse = {
          success: false,
          message: 'Empleado no encontrado'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Empleado encontrado',
        data: employee
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al obtener empleado',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Listar empleados con filtros y paginación
   */
  async getEmployees(req: Request, res: Response): Promise<void> {
    try {
      const query = EmployeeQuerySchema.parse(req.query);
      const result = await employeeService.getEmployees(query);

      const response: ApiResponse = {
        success: true,
        message: 'Empleados obtenidos exitosamente',
        data: result.employees,
        pagination: result.pagination
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al obtener empleados',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Actualizar empleado
   */
  async updateEmployee(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'ID de empleado inválido',
          errors: ['El ID debe ser un número válido']
        };
        res.status(400).json(response);
        return;
      }

      const validatedData = UpdateEmployeeSchema.parse(req.body);
      const employee = await employeeService.updateEmployee(id, validatedData);

      const response: ApiResponse = {
        success: true,
        message: 'Empleado actualizado exitosamente',
        data: employee
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al actualizar empleado',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(400).json(response);
    }
  }

  /**
   * Eliminar empleado
   */
  async deleteEmployee(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        const response: ApiResponse = {
          success: false,
          message: 'ID de empleado inválido',
          errors: ['El ID debe ser un número válido']
        };
        res.status(400).json(response);
        return;
      }

      await employeeService.deleteEmployee(id);

      const response: ApiResponse = {
        success: true,
        message: 'Empleado eliminado exitosamente'
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al eliminar empleado',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(400).json(response);
    }
  }

  /**
   * Agregar entrada al historial laboral
   */
  async addJobHistory(req: Request, res: Response): Promise<void> {
    try {
      const employeeId = parseInt(req.params.id);
      
      if (isNaN(employeeId)) {
        const response: ApiResponse = {
          success: false,
          message: 'ID de empleado inválido',
          errors: ['El ID debe ser un número válido']
        };
        res.status(400).json(response);
        return;
      }

      const validatedData = JobHistorySchema.parse(req.body);
      const jobHistory = await employeeService.addJobHistory(employeeId, validatedData);

      const response: ApiResponse = {
        success: true,
        message: 'Historial laboral agregado exitosamente',
        data: jobHistory
      };

      res.status(201).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al agregar historial laboral',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(400).json(response);
    }
  }

  /**
   * Obtener historial laboral de un empleado
   */
  async getJobHistory(req: Request, res: Response): Promise<void> {
    try {
      const employeeId = parseInt(req.params.id);
      
      if (isNaN(employeeId)) {
        const response: ApiResponse = {
          success: false,
          message: 'ID de empleado inválido',
          errors: ['El ID debe ser un número válido']
        };
        res.status(400).json(response);
        return;
      }

      const jobHistory = await employeeService.getJobHistory(employeeId);

      const response: ApiResponse = {
        success: true,
        message: 'Historial laboral obtenido exitosamente',
        data: jobHistory
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error al obtener historial laboral',
        errors: [error instanceof Error ? error.message : 'Error desconocido']
      };

      res.status(500).json(response);
    }
  }

  /**
   * Obtener estadísticas de empleados
   */
  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const statistics = await employeeService.getStatistics();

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
}

export const employeeController = new EmployeeController();
