// DMS Type Definitions

export interface UserPayload {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roleId: number;
  roleName: string;
  departmentId?: number;
  permissions: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId: number;
  departmentId?: number;
}

export interface CreateDocumentRequest {
  title: string;
  description?: string;
  documentType: string;
  documentNumber?: string;
  priority?: string;
  dueDate?: string;
}

export interface UpdateDocumentRequest {
  title?: string;
  description?: string;
  documentType?: string;
  priority?: string;
  dueDate?: string;
}

export interface WorkflowActionRequest {
  decision: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES';
  decisionNotes?: string;
  assignToUserId?: number;
}

export interface CreateCommentRequest {
  content: string;
  isInternal?: boolean;
}

export interface CreateDepartmentRequest {
  name: string;
  description?: string;
  code: string;
  workflowOrder: number;
}

export interface CreateRoleRequest {
  name: string;
  displayName: string;
  description?: string;
  permissions: string[];
}

export enum DocumentStatus {
  DRAFT = 'DRAFT',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED'
}

export enum WorkflowStepStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  RETURNED = 'RETURNED'
}

export enum Priority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

export enum Permission {
  // Document permissions
  DOCUMENT_CREATE = 'DOCUMENT_CREATE',
  DOCUMENT_READ = 'DOCUMENT_READ',
  DOCUMENT_UPDATE = 'DOCUMENT_UPDATE',
  DOCUMENT_DELETE = 'DOCUMENT_DELETE',
  DOCUMENT_APPROVE = 'DOCUMENT_APPROVE',
  
  // User permissions
  USER_CREATE = 'USER_CREATE',
  USER_READ = 'USER_READ',
  USER_UPDATE = 'USER_UPDATE',
  USER_DELETE = 'USER_DELETE',
  
  // Department permissions
  DEPARTMENT_CREATE = 'DEPARTMENT_CREATE',
  DEPARTMENT_READ = 'DEPARTMENT_READ',
  DEPARTMENT_UPDATE = 'DEPARTMENT_UPDATE',
  DEPARTMENT_DELETE = 'DEPARTMENT_DELETE',
  
  // Role permissions
  ROLE_CREATE = 'ROLE_CREATE',
  ROLE_READ = 'ROLE_READ',
  ROLE_UPDATE = 'ROLE_UPDATE',
  ROLE_DELETE = 'ROLE_DELETE',
  
  // System permissions
  SYSTEM_ADMIN = 'SYSTEM_ADMIN',
  VIEW_ALL_DOCUMENTS = 'VIEW_ALL_DOCUMENTS',
  VIEW_REPORTS = 'VIEW_REPORTS'
}
