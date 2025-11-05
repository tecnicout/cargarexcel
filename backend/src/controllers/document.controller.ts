import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateDocumentRequest, UpdateDocumentRequest, Permission } from '../types/dms.types';

const prisma = new PrismaClient();

/**
 * Create a new document
 */
export const createDocument = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { title, description, documentType, documentNumber, priority, dueDate }: CreateDocumentRequest = req.body;
    const file = req.file;

    if (!title || !documentType || !file) {
      res.status(400).json({
        success: false,
        message: 'Title, document type, and file are required'
      });
      return;
    }

    // Create document
    const document = await prisma.document.create({
      data: {
        title,
        description,
        documentType,
        documentNumber,
        fileName: file.filename,
        fileUrl: file.path,
        fileSize: file.size,
        mimeType: file.mimetype,
        priority: priority || 'NORMAL',
        status: 'DRAFT',
        createdById: req.user.id,
        currentDepartmentId: req.user.departmentId || null,
        dueDate: dueDate ? new Date(dueDate) : null
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        currentDepartment: true
      }
    });

    // Create initial version
    await prisma.documentVersion.create({
      data: {
        documentId: document.id,
        version: 1,
        fileName: file.filename,
        fileUrl: file.path,
        fileSize: file.size,
        mimeType: file.mimetype,
        uploadedById: req.user.id,
        changeDescription: 'Initial version'
      }
    });

    // Create history entry
    await prisma.documentHistory.create({
      data: {
        documentId: document.id,
        action: 'CREATED',
        description: `Document created: ${title}`,
        performedById: req.user.id
      }
    });

    res.status(201).json({
      success: true,
      message: 'Document created successfully',
      data: document
    });
  } catch (error) {
    console.error('Create document error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating document'
    });
  }
};

/**
 * Get all documents (with filters)
 */
export const getDocuments = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { status, departmentId, documentType, priority } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const where: any = {};

    // If user doesn't have VIEW_ALL_DOCUMENTS permission, filter by department
    if (!req.user.permissions.includes(Permission.VIEW_ALL_DOCUMENTS)) {
      if (req.user.departmentId) {
        where.currentDepartmentId = req.user.departmentId;
      } else {
        where.createdById = req.user.id;
      }
    }

    if (status) where.status = status;
    if (departmentId) where.currentDepartmentId = parseInt(departmentId as string);
    if (documentType) where.documentType = documentType;
    if (priority) where.priority = priority;

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          currentDepartment: true,
          workflowSteps: {
            include: {
              department: true,
              assignedTo: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true
                }
              }
            },
            orderBy: {
              stepOrder: 'asc'
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.document.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        documents,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching documents'
    });
  }
};

/**
 * Get document by ID
 */
export const getDocumentById = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id: parseInt(id) },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        currentDepartment: true,
        workflowSteps: {
          include: {
            department: true,
            assignedTo: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            },
            comments: {
              include: {
                user: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true
                  }
                }
              },
              orderBy: {
                createdAt: 'desc'
              }
            }
          },
          orderBy: {
            stepOrder: 'asc'
          }
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        versions: {
          include: {
            uploadedBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          },
          orderBy: {
            version: 'desc'
          }
        },
        history: {
          include: {
            performedBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    if (!document) {
      res.status(404).json({
        success: false,
        message: 'Document not found'
      });
      return;
    }

    // Check access permissions
    const hasAccess = 
      req.user.permissions.includes(Permission.VIEW_ALL_DOCUMENTS) ||
      document.createdById === req.user.id ||
      document.currentDepartmentId === req.user.departmentId;

    if (!hasAccess) {
      res.status(403).json({
        success: false,
        message: 'Access denied'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching document'
    });
  }
};

/**
 * Update document
 */
export const updateDocument = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const updates: UpdateDocumentRequest = req.body;

    const document = await prisma.document.findUnique({
      where: { id: parseInt(id) }
    });

    if (!document) {
      res.status(404).json({
        success: false,
        message: 'Document not found'
      });
      return;
    }

    // Check permissions
    const canUpdate = 
      req.user.permissions.includes(Permission.DOCUMENT_UPDATE) &&
      (document.createdById === req.user.id || 
       req.user.permissions.includes(Permission.VIEW_ALL_DOCUMENTS));

    if (!canUpdate) {
      res.status(403).json({
        success: false,
        message: 'Access denied'
      });
      return;
    }

    const updatedDocument = await prisma.document.update({
      where: { id: parseInt(id) },
      data: {
        ...updates,
        dueDate: updates.dueDate ? new Date(updates.dueDate) : undefined
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        currentDepartment: true
      }
    });

    // Create history entry
    await prisma.documentHistory.create({
      data: {
        documentId: updatedDocument.id,
        action: 'UPDATED',
        description: 'Document updated',
        details: JSON.stringify(updates),
        performedById: req.user.id
      }
    });

    res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      data: updatedDocument
    });
  } catch (error) {
    console.error('Update document error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating document'
    });
  }
};

/**
 * Delete document
 */
export const deleteDocument = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id: parseInt(id) }
    });

    if (!document) {
      res.status(404).json({
        success: false,
        message: 'Document not found'
      });
      return;
    }

    // Check permissions
    const canDelete = 
      req.user.permissions.includes(Permission.DOCUMENT_DELETE) &&
      (document.createdById === req.user.id || 
       req.user.permissions.includes(Permission.SYSTEM_ADMIN));

    if (!canDelete) {
      res.status(403).json({
        success: false,
        message: 'Access denied'
      });
      return;
    }

    await prisma.document.delete({
      where: { id: parseInt(id) }
    });

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting document'
    });
  }
};
