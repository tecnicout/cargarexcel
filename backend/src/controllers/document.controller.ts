import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateDocumentDto, UpdateDocumentDto, DocumentStatus } from '../types/dms.types';

const prisma = new PrismaClient();

export class DocumentController {
  // Create document
  async createDocument(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { title, description, documentType, documentNumber, priority, dueDate }: CreateDocumentDto = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: 'File is required' });
      }

      if (!title || !documentType) {
        return res.status(400).json({ error: 'Title and document type are required' });
      }

      // Create document
      const document = await prisma.document.create({
        data: {
          title,
          description: description || null,
          documentType,
          documentNumber: documentNumber || null,
          fileName: file.originalname,
          fileUrl: file.path,
          fileSize: file.size,
          mimeType: file.mimetype,
          priority: priority || 'NORMAL',
          status: DocumentStatus.DRAFT,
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
          fileName: file.originalname,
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
        message: 'Document created successfully',
        document
      });
    } catch (error) {
      console.error('Create document error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get all documents (with filters)
  async getDocuments(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { status, departmentId, createdById, documentType, priority } = req.query;

      // Build filter based on user role
      const where: any = {};

      // If user is not admin, only show documents from their department or created by them
      if (req.user.roleName !== 'ADMIN') {
        where.OR = [
          { currentDepartmentId: req.user.departmentId },
          { createdById: req.user.id }
        ];
      }

      // Apply additional filters
      if (status) where.status = status;
      if (departmentId) where.currentDepartmentId = parseInt(departmentId as string);
      if (createdById) where.createdById = parseInt(createdById as string);
      if (documentType) where.documentType = documentType;
      if (priority) where.priority = priority;

      const documents = await prisma.document.findMany({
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
          },
          _count: {
            select: {
              comments: true,
              versions: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      res.json({ documents });
    } catch (error) {
      console.error('Get documents error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get document by ID
  async getDocumentById(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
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
              email: true,
              department: true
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
        return res.status(404).json({ error: 'Document not found' });
      }

      // Check access rights
      if (req.user.roleName !== 'ADMIN') {
        const hasAccess = 
          document.createdById === req.user.id ||
          document.currentDepartmentId === req.user.departmentId;

        if (!hasAccess) {
          return res.status(403).json({ error: 'Access denied' });
        }
      }

      res.json({ document });
    } catch (error) {
      console.error('Get document error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Update document
  async updateDocument(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const { title, description, documentType, priority, dueDate }: UpdateDocumentDto = req.body;

      const document = await prisma.document.findUnique({
        where: { id: parseInt(id) }
      });

      if (!document) {
        return res.status(404).json({ error: 'Document not found' });
      }

      // Check if user can edit
      if (req.user.roleName !== 'ADMIN' && document.createdById !== req.user.id) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const updatedDocument = await prisma.document.update({
        where: { id: parseInt(id) },
        data: {
          title: title || document.title,
          description: description !== undefined ? description : document.description,
          documentType: documentType || document.documentType,
          priority: priority || document.priority,
          dueDate: dueDate ? new Date(dueDate) : document.dueDate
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
          documentId: document.id,
          action: 'UPDATED',
          description: 'Document updated',
          performedById: req.user.id
        }
      });

      res.json({
        message: 'Document updated successfully',
        document: updatedDocument
      });
    } catch (error) {
      console.error('Update document error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Delete document
  async deleteDocument(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;

      const document = await prisma.document.findUnique({
        where: { id: parseInt(id) }
      });

      if (!document) {
        return res.status(404).json({ error: 'Document not found' });
      }

      // Only admin or creator can delete
      if (req.user.roleName !== 'ADMIN' && document.createdById !== req.user.id) {
        return res.status(403).json({ error: 'Access denied' });
      }

      await prisma.document.delete({
        where: { id: parseInt(id) }
      });

      res.json({ message: 'Document deleted successfully' });
    } catch (error) {
      console.error('Delete document error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get documents for current user's department
  async getMyDepartmentDocuments(req: Request, res: Response) {
    try {
      if (!req.user || !req.user.departmentId) {
        return res.status(400).json({ error: 'User not assigned to a department' });
      }

      const documents = await prisma.document.findMany({
        where: {
          currentDepartmentId: req.user.departmentId,
          status: {
            in: ['IN_REVIEW', 'APPROVED']
          }
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          currentDepartment: true,
          _count: {
            select: {
              comments: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      res.json({ documents });
    } catch (error) {
      console.error('Get department documents error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
