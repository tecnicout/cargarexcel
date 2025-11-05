import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { AuthController } from '../controllers/auth.controller';
import { DocumentController } from '../controllers/document.controller';
import { WorkflowController } from '../controllers/workflow.controller';
import { CommentController } from '../controllers/comment.controller';
import { AdminController } from '../controllers/admin.controller';
import { authenticateToken, requirePermission, requireRole } from '../middleware/auth.middleware';
import { Permission } from '../types/dms.types';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/documents/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'image/jpg'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, Word, Excel, and images are allowed.'));
    }
  }
});

// Initialize controllers
const authController = new AuthController();
const documentController = new DocumentController();
const workflowController = new WorkflowController();
const commentController = new CommentController();
const adminController = new AdminController();

// ============ AUTH ROUTES ============
router.post('/auth/register', authController.register.bind(authController));
router.post('/auth/login', authController.login.bind(authController));
router.get('/auth/me', authenticateToken, authController.getCurrentUser.bind(authController));

// ============ DOCUMENT ROUTES ============
router.post(
  '/documents',
  authenticateToken,
  requirePermission(Permission.CREATE_DOCUMENT),
  upload.single('file'),
  documentController.createDocument.bind(documentController)
);

router.get(
  '/documents',
  authenticateToken,
  requirePermission(Permission.VIEW_DOCUMENT),
  documentController.getDocuments.bind(documentController)
);

router.get(
  '/documents/my-department',
  authenticateToken,
  requirePermission(Permission.VIEW_DOCUMENT),
  documentController.getMyDepartmentDocuments.bind(documentController)
);

router.get(
  '/documents/:id',
  authenticateToken,
  requirePermission(Permission.VIEW_DOCUMENT),
  documentController.getDocumentById.bind(documentController)
);

router.put(
  '/documents/:id',
  authenticateToken,
  requirePermission(Permission.EDIT_DOCUMENT),
  documentController.updateDocument.bind(documentController)
);

router.delete(
  '/documents/:id',
  authenticateToken,
  requirePermission(Permission.DELETE_DOCUMENT),
  documentController.deleteDocument.bind(documentController)
);

// ============ WORKFLOW ROUTES ============
router.post(
  '/documents/:id/workflow/start',
  authenticateToken,
  requirePermission(Permission.CREATE_DOCUMENT),
  workflowController.startWorkflow.bind(workflowController)
);

router.post(
  '/documents/:id/workflow/process',
  authenticateToken,
  requirePermission(Permission.APPROVE_DOCUMENT),
  workflowController.processWorkflowStep.bind(workflowController)
);

router.get(
  '/documents/:id/workflow/history',
  authenticateToken,
  requirePermission(Permission.VIEW_DOCUMENT),
  workflowController.getWorkflowHistory.bind(workflowController)
);

router.post(
  '/workflow/steps/:stepId/assign',
  authenticateToken,
  workflowController.assignWorkflowStep.bind(workflowController)
);

// ============ COMMENT ROUTES ============
router.post(
  '/documents/:id/comments',
  authenticateToken,
  requirePermission(Permission.VIEW_DOCUMENT),
  commentController.addComment.bind(commentController)
);

router.get(
  '/documents/:id/comments',
  authenticateToken,
  requirePermission(Permission.VIEW_DOCUMENT),
  commentController.getComments.bind(commentController)
);

router.put(
  '/comments/:commentId',
  authenticateToken,
  commentController.updateComment.bind(commentController)
);

router.delete(
  '/comments/:commentId',
  authenticateToken,
  commentController.deleteComment.bind(commentController)
);

// ============ ADMIN ROUTES - DEPARTMENTS ============
router.post(
  '/admin/departments',
  authenticateToken,
  requirePermission(Permission.MANAGE_DEPARTMENTS),
  adminController.createDepartment.bind(adminController)
);

router.get(
  '/admin/departments',
  authenticateToken,
  requirePermission(Permission.VIEW_DEPARTMENTS),
  adminController.getDepartments.bind(adminController)
);

router.put(
  '/admin/departments/:id',
  authenticateToken,
  requirePermission(Permission.MANAGE_DEPARTMENTS),
  adminController.updateDepartment.bind(adminController)
);

router.delete(
  '/admin/departments/:id',
  authenticateToken,
  requirePermission(Permission.MANAGE_DEPARTMENTS),
  adminController.deleteDepartment.bind(adminController)
);

// ============ ADMIN ROUTES - ROLES ============
router.post(
  '/admin/roles',
  authenticateToken,
  requirePermission(Permission.MANAGE_ROLES),
  adminController.createRole.bind(adminController)
);

router.get(
  '/admin/roles',
  authenticateToken,
  requirePermission(Permission.VIEW_ROLES),
  adminController.getRoles.bind(adminController)
);

router.put(
  '/admin/roles/:id',
  authenticateToken,
  requirePermission(Permission.MANAGE_ROLES),
  adminController.updateRole.bind(adminController)
);

router.delete(
  '/admin/roles/:id',
  authenticateToken,
  requirePermission(Permission.MANAGE_ROLES),
  adminController.deleteRole.bind(adminController)
);

// ============ ADMIN ROUTES - USERS ============
router.get(
  '/admin/users',
  authenticateToken,
  requirePermission(Permission.VIEW_USERS),
  adminController.getUsers.bind(adminController)
);

router.get(
  '/admin/users/:id',
  authenticateToken,
  requirePermission(Permission.VIEW_USERS),
  adminController.getUserById.bind(adminController)
);

router.put(
  '/admin/users/:id',
  authenticateToken,
  requirePermission(Permission.MANAGE_USERS),
  adminController.updateUser.bind(adminController)
);

router.delete(
  '/admin/users/:id',
  authenticateToken,
  requirePermission(Permission.MANAGE_USERS),
  adminController.deleteUser.bind(adminController)
);

// ============ ADMIN ROUTES - STATISTICS ============
router.get(
  '/admin/statistics',
  authenticateToken,
  requireRole('ADMIN'),
  adminController.getStatistics.bind(adminController)
);

export default router;
