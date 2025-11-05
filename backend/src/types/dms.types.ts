// Types and interfaces for DMS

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

export interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId: number;
  departmentId?: number;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface CreateDocumentDto {
  title: string;
  description?: string;
  documentType: string;
  documentNumber?: string;
  priority?: string;
  dueDate?: Date;
}

export interface UpdateDocumentDto {
  title?: string;
  description?: string;
  documentType?: string;
  priority?: string;
  dueDate?: Date;
}

export interface CreateCommentDto {
  content: string;
  isInternal?: boolean;
}

export interface WorkflowActionDto {
  decision: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES';
  decisionNotes?: string;
  assignToUserId?: number;
}

export interface CreateDepartmentDto {
  name: string;
  description?: string;
  code: string;
  workflowOrder: number;
}

export interface CreateRoleDto {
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
  CREATE_DOCUMENT = 'CREATE_DOCUMENT',
  VIEW_DOCUMENT = 'VIEW_DOCUMENT',
  EDIT_DOCUMENT = 'EDIT_DOCUMENT',
  DELETE_DOCUMENT = 'DELETE_DOCUMENT',
  APPROVE_DOCUMENT = 'APPROVE_DOCUMENT',
  
  // User permissions
  MANAGE_USERS = 'MANAGE_USERS',
  VIEW_USERS = 'VIEW_USERS',
  
  // Department permissions
  MANAGE_DEPARTMENTS = 'MANAGE_DEPARTMENTS',
  VIEW_DEPARTMENTS = 'VIEW_DEPARTMENTS',
  
  // Role permissions
  MANAGE_ROLES = 'MANAGE_ROLES',
  VIEW_ROLES = 'VIEW_ROLES',
  
  // System permissions
  VIEW_REPORTS = 'VIEW_REPORTS',
  MANAGE_SYSTEM = 'MANAGE_SYSTEM'
}
