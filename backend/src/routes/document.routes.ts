import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  createDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument
} from '../controllers/document.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { Permission } from '../types/dms.types';

const router = Router();

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads', 'documents');

// Create upload directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common document types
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

/**
 * @route   POST /api/documents
 * @desc    Create a new document
 * @access  Private (requires DOCUMENT_CREATE permission)
 */
router.post(
  '/',
  authenticate,
  authorize(Permission.DOCUMENT_CREATE),
  upload.single('file'),
  createDocument
);

/**
 * @route   GET /api/documents
 * @desc    Get all documents (with filters)
 * @access  Private (requires DOCUMENT_READ permission)
 */
router.get(
  '/',
  authenticate,
  authorize(Permission.DOCUMENT_READ),
  getDocuments
);

/**
 * @route   GET /api/documents/:id
 * @desc    Get document by ID
 * @access  Private (requires DOCUMENT_READ permission)
 */
router.get(
  '/:id',
  authenticate,
  authorize(Permission.DOCUMENT_READ),
  getDocumentById
);

/**
 * @route   PUT /api/documents/:id
 * @desc    Update document
 * @access  Private (requires DOCUMENT_UPDATE permission)
 */
router.put(
  '/:id',
  authenticate,
  authorize(Permission.DOCUMENT_UPDATE),
  updateDocument
);

/**
 * @route   DELETE /api/documents/:id
 * @desc    Delete document
 * @access  Private (requires DOCUMENT_DELETE permission)
 */
router.delete(
  '/:id',
  authenticate,
  authorize(Permission.DOCUMENT_DELETE),
  deleteDocument
);

export default router;
