// Tipos para empleados
export interface Employee {
  id: number;
  uniqueCode: string;  // Código único generado automáticamente
  employeeCode: string;
  documentNumber: string;
  fullName: string;
  firstName: string;   // Nombre
  lastName: string;    // Apellido
  company: string;
  currentPosition: string;
  position: string;    // Alias para currentPosition
  department: string;  // Departamento
  startDate: string;
  hireDate: string;    // Alias para startDate
  phoneNumber: string;
  email: string;
  salary?: number;     // Salario
  status?: string;     // Estado del empleado
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  jobHistory?: JobHistory[];
  uploadBatch?: UploadBatch;
}

// Tipos para historial laboral
export interface JobHistory {
  id: number;
  employeeId: number;
  position: string;
  company?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// Tipos para formularios
export interface EmployeeFormData {
  documentNumber: string;
  fullName: string;
  company: string;
  currentPosition: string;
  startDate: string;
  phoneNumber: string;
  email: string;
}

export interface JobHistoryFormData {
  position: string;
  company?: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

// Tipos para carga de archivos
export interface UploadBatch {
  id: number;
  fileName: string;
  fileSize: number;
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
  uploadedAt: string;
  processedAt?: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'PARTIAL';
  errorLog?: ProcessingError[];
  employees?: Employee[];
}

export interface ProcessingError {
  row?: number;
  field?: string;
  message: string;
  data?: any;
}

// Tipos para respuestas de API
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Tipos para filtros y consultas
export interface EmployeeFilters {
  page?: number;
  limit?: number;
  search?: string;
  company?: string;
  position?: string;
  sortBy?: 'createdAt' | 'fullName' | 'company' | 'startDate';
  sortOrder?: 'asc' | 'desc';
}

// Tipos para estadísticas
export interface EmployeeStatistics {
  totalEmployees: number;
  activeEmployees: number;
  companiesCount: number;
  positionsCount: number;
  recentHires: number;
}

export interface UploadStatistics {
  totalUploads: number;
  successfulUploads: number;
  failedUploads: number;
  partialUploads: number;
  totalEmployeesFromUploads: number;
}

// Tipos para notificaciones
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

// Tipos para el contexto de la aplicación
export interface AppContextType {
  loading: boolean;
  setLoading: (loading: boolean) => void;
  notification: Notification | null;
  showNotification: (notification: Omit<Notification, 'id'>) => void;
  hideNotification: () => void;
}
