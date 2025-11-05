import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateCommentDto } from '../types/dms.types';

const prisma = new PrismaClient();

export class CommentController {
  // Add comment to document
  async addComment(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const { content, isInternal }: CreateCommentDto = req.body;

      if (!content) {
        return res.status(400).json({ error: 'Comment content is required' });
      }

      const document = await prisma.document.findUnique({
        where: { id: parseInt(id) }
      });

      if (!document) {
        return res.status(404).json({ error: 'Document not found' });
      }

      // Check access
      if (req.user.roleName !== 'ADMIN') {
        const hasAccess = 
          document.createdById === req.user.id ||
          document.currentDepartmentId === req.user.departmentId;

        if (!hasAccess) {
          return res.status(403).json({ error: 'Access denied' });
        }
      }

      // Find active workflow step for user's department
      const workflowStep = await prisma.workflowStep.findFirst({
        where: {
          documentId: document.id,
          departmentId: req.user.departmentId || undefined,
          status: 'IN_PROGRESS'
        }
      });

      const comment = await prisma.comment.create({
        data: {
          documentId: document.id,
          workflowStepId: workflowStep?.id || null,
          userId: req.user.id,
          content,
          isInternal: isInternal || false
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              department: true
            }
          },
          workflowStep: {
            include: {
              department: true
            }
          }
        }
      });

      // Create history entry
      await prisma.documentHistory.create({
        data: {
          documentId: document.id,
          action: 'COMMENTED',
          description: `Comment added by ${req.user.firstName} ${req.user.lastName}`,
          performedById: req.user.id
        }
      });

      res.status(201).json({
        message: 'Comment added successfully',
        comment
      });
    } catch (error) {
      console.error('Add comment error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get comments for a document
  async getComments(req: Request, res: Response) {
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

      // Check access
      if (req.user.roleName !== 'ADMIN') {
        const hasAccess = 
          document.createdById === req.user.id ||
          document.currentDepartmentId === req.user.departmentId;

        if (!hasAccess) {
          return res.status(403).json({ error: 'Access denied' });
        }
      }

      const comments = await prisma.comment.findMany({
        where: {
          documentId: parseInt(id),
          // Hide internal comments from non-department members
          OR: [
            { isInternal: false },
            { 
              isInternal: true,
              user: {
                departmentId: req.user.departmentId
              }
            }
          ]
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              department: true
            }
          },
          workflowStep: {
            include: {
              department: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      res.json({ comments });
    } catch (error) {
      console.error('Get comments error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Update comment
  async updateComment(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { commentId } = req.params;
      const { content } = req.body;

      const comment = await prisma.comment.findUnique({
        where: { id: parseInt(commentId) }
      });

      if (!comment) {
        return res.status(404).json({ error: 'Comment not found' });
      }

      // Only comment owner can update
      if (comment.userId !== req.user.id) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const updatedComment = await prisma.comment.update({
        where: { id: parseInt(commentId) },
        data: { content },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        }
      });

      res.json({
        message: 'Comment updated successfully',
        comment: updatedComment
      });
    } catch (error) {
      console.error('Update comment error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Delete comment
  async deleteComment(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { commentId } = req.params;

      const comment = await prisma.comment.findUnique({
        where: { id: parseInt(commentId) }
      });

      if (!comment) {
        return res.status(404).json({ error: 'Comment not found' });
      }

      // Only comment owner or admin can delete
      if (req.user.roleName !== 'ADMIN' && comment.userId !== req.user.id) {
        return res.status(403).json({ error: 'Access denied' });
      }

      await prisma.comment.delete({
        where: { id: parseInt(commentId) }
      });

      res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
      console.error('Delete comment error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
