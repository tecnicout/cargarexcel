import { PrismaClient } from '@prisma/client';
import { Employee, UpdateEmployee, JobHistory, EmployeeQuery } from '../types/schemas';

const prisma = new PrismaClient();

export class EmployeeService {
  
  /**
   * Genera un código único para el empleado
   */
  private async generateEmployeeCode(): Promise<string> {
    const lastEmployee = await prisma.employee.findFirst({
      orderBy: { id: 'desc' },
      select: { employeeCode: true }
    });

    if (!lastEmployee) {
      return '000001';
    }

    const lastCode = parseInt(lastEmployee.employeeCode);
    const newCode = lastCode + 1;
    return newCode.toString().padStart(6, '0');
  }

  /**
   * Crear un nuevo empleado
   */
  async createEmployee(employeeData: Employee, uploadBatchId?: number): Promise<any> {
    try {
      const employeeCode = await this.generateEmployeeCode();

      const employee = await prisma.employee.create({
        data: {
          employeeCode,
          documentNumber: employeeData.documentNumber,
          fullName: employeeData.fullName,
          company: employeeData.company,
          currentPosition: employeeData.currentPosition,
          startDate: employeeData.startDate,
          phoneNumber: employeeData.phoneNumber,
          email: employeeData.email,
          uploadBatchId
        },
        include: {
          jobHistory: true,
          uploadBatch: true
        }
      });

      return employee;
    } catch (error: any) {
      if (error.code === 'P2002') {
        // Error de restricción única
        const field = error.meta?.target?.[0];
        throw new Error(`Ya existe un empleado con el mismo ${field === 'documentNumber' ? 'número de documento' : 'correo electrónico'}`);
      }
      throw error;
    }
  }

  /**
   * Crear múltiples empleados (para carga masiva)
   */
  async createMultipleEmployees(employeesData: Employee[], uploadBatchId?: number): Promise<{
    successful: any[];
    failed: { employee: Employee; error: string }[];
  }> {
    const successful: any[] = [];
    const failed: { employee: Employee; error: string }[] = [];

    for (const employeeData of employeesData) {
      try {
        const employee = await this.createEmployee(employeeData, uploadBatchId);
        successful.push(employee);
      } catch (error) {
        failed.push({
          employee: employeeData,
          error: error instanceof Error ? error.message : 'Error desconocido'
        });
      }
    }

    return { successful, failed };
  }

  /**
   * Obtener empleado por ID
   */
  async getEmployeeById(id: number): Promise<any | null> {
    return await prisma.employee.findUnique({
      where: { id },
      include: {
        jobHistory: {
          orderBy: { startDate: 'desc' }
        },
        uploadBatch: true
      }
    });
  }

  /**
   * Obtener empleado por código
   */
  async getEmployeeByCode(employeeCode: string): Promise<any | null> {
    return await prisma.employee.findUnique({
      where: { employeeCode },
      include: {
        jobHistory: {
          orderBy: { startDate: 'desc' }
        },
        uploadBatch: true
      }
    });
  }

  /**
   * Obtener empleado por número de documento
   */
  async getEmployeeByDocument(documentNumber: string): Promise<any | null> {
    return await prisma.employee.findUnique({
      where: { documentNumber },
      include: {
        jobHistory: {
          orderBy: { startDate: 'desc' }
        },
        uploadBatch: true
      }
    });
  }

  /**
   * Listar empleados con paginación y filtros
   */
  async getEmployees(query: EmployeeQuery): Promise<{
    employees: any[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const { page, limit, search, company, position, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    // Construir filtros
    const where: any = {
      isActive: true
    };

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { documentNumber: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { employeeCode: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (company) {
      where.company = { contains: company, mode: 'insensitive' };
    }

    if (position) {
      where.currentPosition = { contains: position, mode: 'insensitive' };
    }

    // Obtener total de registros
    const total = await prisma.employee.count({ where });

    // Obtener empleados
    const employees = await prisma.employee.findMany({
      where,
      include: {
        jobHistory: {
          orderBy: { startDate: 'desc' },
          take: 1 // Solo el más reciente para la lista
        },
        uploadBatch: {
          select: { fileName: true, uploadedAt: true }
        }
      },
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit
    });

    return {
      employees,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Actualizar empleado
   */
  async updateEmployee(id: number, updateData: UpdateEmployee): Promise<any> {
    try {
      const employee = await prisma.employee.update({
        where: { id },
        data: updateData,
        include: {
          jobHistory: {
            orderBy: { startDate: 'desc' }
          },
          uploadBatch: true
        }
      });

      return employee;
    } catch (error: any) {
      if (error.code === 'P2002') {
        const field = error.meta?.target?.[0];
        throw new Error(`Ya existe un empleado con el mismo ${field === 'documentNumber' ? 'número de documento' : 'correo electrónico'}`);
      }
      if (error.code === 'P2025') {
        throw new Error('Empleado no encontrado');
      }
      throw error;
    }
  }

  /**
   * Eliminar empleado (soft delete)
   */
  async deleteEmployee(id: number): Promise<void> {
    try {
      await prisma.employee.update({
        where: { id },
        data: { isActive: false }
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new Error('Empleado no encontrado');
      }
      throw error;
    }
  }

  /**
   * Agregar entrada al historial laboral
   */
  async addJobHistory(employeeId: number, jobHistoryData: JobHistory): Promise<any> {
    try {
      // Verificar que el empleado existe
      const employee = await prisma.employee.findUnique({
        where: { id: employeeId }
      });

      if (!employee) {
        throw new Error('Empleado no encontrado');
      }

      const jobHistory = await prisma.jobHistory.create({
        data: {
          employeeId,
          position: jobHistoryData.position,
          company: jobHistoryData.company,
          startDate: jobHistoryData.startDate,
          endDate: jobHistoryData.endDate,
          description: jobHistoryData.description
        }
      });

      return jobHistory;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtener historial laboral de un empleado
   */
  async getJobHistory(employeeId: number): Promise<any[]> {
    return await prisma.jobHistory.findMany({
      where: { employeeId },
      orderBy: { startDate: 'desc' }
    });
  }

  /**
   * Actualizar entrada del historial laboral
   */
  async updateJobHistory(id: number, jobHistoryData: Partial<JobHistory>): Promise<any> {
    try {
      const jobHistory = await prisma.jobHistory.update({
        where: { id },
        data: jobHistoryData
      });

      return jobHistory;
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new Error('Entrada de historial no encontrada');
      }
      throw error;
    }
  }

  /**
   * Eliminar entrada del historial laboral
   */
  async deleteJobHistory(id: number): Promise<void> {
    try {
      await prisma.jobHistory.delete({
        where: { id }
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new Error('Entrada de historial no encontrada');
      }
      throw error;
    }
  }

  /**
   * Obtener estadísticas de empleados
   */
  async getStatistics(): Promise<{
    totalEmployees: number;
    activeEmployees: number;
    companiesCount: number;
    positionsCount: number;
    recentHires: number;
  }> {
    const totalEmployees = await prisma.employee.count();
    const activeEmployees = await prisma.employee.count({
      where: { isActive: true }
    });

    const companies = await prisma.employee.groupBy({
      by: ['company'],
      where: { isActive: true }
    });

    const positions = await prisma.employee.groupBy({
      by: ['currentPosition'],
      where: { isActive: true }
    });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentHires = await prisma.employee.count({
      where: {
        isActive: true,
        createdAt: {
          gte: thirtyDaysAgo
        }
      }
    });

    return {
      totalEmployees,
      activeEmployees,
      companiesCount: companies.length,
      positionsCount: positions.length,
      recentHires
    };
  }
}

export const employeeService = new EmployeeService();
