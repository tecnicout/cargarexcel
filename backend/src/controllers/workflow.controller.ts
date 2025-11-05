import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { WorkflowActionDto, DocumentStatus, WorkflowStepStatus } from '../types/dms.types';

const prisma = new PrismaClient();

export class WorkflowController {
  // Start workflow for a document
  async startWorkflow(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;

      const document = await prisma.document.findUnique({
        where: { id: parseInt(id) },
        include: { currentDepartment: true }
      });

      if (!document) {
        return res.status(404).json({ error: 'Document not found' });
      }

      // Only creator or admin can start workflow
      if (req.user.roleName !== 'ADMIN' && document.createdById !== req.user.id) {
        return res.status(403).json({ error: 'Access denied' });
      }

      if (document.status !== DocumentStatus.DRAFT) {
        return res.status(400).json({ error: 'Document is already in workflow' });
      }

      // Get all departments in workflow order
      const departments = await prisma.department.findMany({
        where: { isActive: true },
        orderBy: { workflowOrder: 'asc' }
      });

      if (departments.length === 0) {
        return res.status(400).json({ error: 'No departments configured' });
      }

      // Create workflow steps for all departments
      const workflowSteps = await Promise.all(
        departments.map((dept, index) =>
          prisma.workflowStep.create({
            data: {
              documentId: document.id,
              departmentId: dept.id,
              stepOrder: index + 1,
              status: index === 0 ? WorkflowStepStatus.IN_PROGRESS : WorkflowStepStatus.PENDING
            }
          })
        )
      );

      // Update document status and current department
      const updatedDocument = await prisma.document.update({
        where: { id: document.id },
        data: {
          status: DocumentStatus.IN_REVIEW,
          currentDepartmentId: departments[0].id
        },
        include: {
          currentDepartment: true,
          workflowSteps: {
            include: {
              department: true
            },
            orderBy: {
              stepOrder: 'asc'
            }
          }
        }
      });

      // Create history entry
      await prisma.documentHistory.create({
        data: {
          documentId: document.id,
          action: 'WORKFLOW_STARTED',
          description: 'Workflow started',
          performedById: req.user.id
        }
      });

      res.json({
        message: 'Workflow started successfully',
        document: updatedDocument
      });
    } catch (error) {
      console.error('Start workflow error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Process workflow step (approve/reject)
  async processWorkflowStep(req: Request, res: Response) {
    try {
      if (!req.user || !req.user.departmentId) {
        return res.status(400).json({ error: 'User not assigned to a department' });
      }

      const { id } = req.params;
      const { decision, decisionNotes, assignToUserId }: WorkflowActionDto = req.body;

      const document = await prisma.document.findUnique({
        where: { id: parseInt(id) },
        include: {
          workflowSteps: {
            include: {
              department: true
            },
            orderBy: {
              stepOrder: 'asc'
            }
          }
        }
      });

      if (!document) {
        return res.status(404).json({ error: 'Document not found' });
      }

      // Find current workflow step for user's department
      const currentStep = document.workflowSteps.find(
        step => step.departmentId === req.user!.departmentId && 
                step.status === WorkflowStepStatus.IN_PROGRESS
      );

      if (!currentStep) {
        return res.status(400).json({ 
          error: 'No active workflow step for your department' 
        });
      }

      // Update current step
      await prisma.workflowStep.update({
        where: { id: currentStep.id },
        data: {
          decision,
          decisionNotes: decisionNotes || null,
          status: decision === 'APPROVE' ? WorkflowStepStatus.APPROVED : 
                  decision === 'REJECT' ? WorkflowStepStatus.REJECTED :
                  WorkflowStepStatus.RETURNED,
          completedAt: new Date(),
          assignedToId: req.user.id
        }
      });

      let newStatus = document.status;
      let newDepartmentId = document.currentDepartmentId;

      if (decision === 'APPROVE') {
        // Find next step
        const nextStep = document.workflowSteps.find(
          step => step.stepOrder === currentStep.stepOrder + 1
        );

        if (nextStep) {
          // Move to next department
          await prisma.workflowStep.update({
            where: { id: nextStep.id },
            data: {
              status: WorkflowStepStatus.IN_PROGRESS,
              startedAt: new Date(),
              assignedToId: assignToUserId || null
            }
          });
          newDepartmentId = nextStep.departmentId;
        } else {
          // All steps completed
          newStatus = DocumentStatus.COMPLETED;
          newDepartmentId = null;
        }
      } else if (decision === 'REJECT') {
        // Document rejected
        newStatus = DocumentStatus.REJECTED;
      } else if (decision === 'REQUEST_CHANGES') {
        // Return to creator
        newStatus = DocumentStatus.DRAFT;
        newDepartmentId = null;
      }

      // Update document
      const updatedDocument = await prisma.document.update({
        where: { id: document.id },
        data: {
          status: newStatus,
          currentDepartmentId: newDepartmentId,
          completedAt: newStatus === DocumentStatus.COMPLETED ? new Date() : null
        },
        include: {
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
        }
      });

      // Create history entry
      await prisma.documentHistory.create({
        data: {
          documentId: document.id,
          action: decision === 'APPROVE' ? 'APPROVED' : 
                  decision === 'REJECT' ? 'REJECTED' : 'RETURNED',
          description: `Document ${decision.toLowerCase()}ed by ${req.user.firstName} ${req.user.lastName}`,
          details: decisionNotes ? JSON.stringify({ notes: decisionNotes }) : null,
          performedById: req.user.id
        }
      });

      res.json({
        message: `Document ${decision.toLowerCase()}ed successfully`,
        document: updatedDocument
      });
    } catch (error) {
      console.error('Process workflow error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get workflow history for a document
  async getWorkflowHistory(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;

      const history = await prisma.documentHistory.findMany({
        where: { documentId: parseInt(id) },
        include: {
          performedBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              department: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      res.json({ history });
    } catch (error) {
      console.error('Get workflow history error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Assign workflow step to user
  async assignWorkflowStep(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { stepId } = req.params;
      const { userId } = req.body;

      const step = await prisma.workflowStep.findUnique({
        where: { id: parseInt(stepId) },
        include: {
          document: true,
          department: true
        }
      });

      if (!step) {
        return res.status(404).json({ error: 'Workflow step not found' });
      }

      // Check if user can assign (must be from same department or admin)
      if (req.user.roleName !== 'ADMIN' && step.departmentId !== req.user.departmentId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Verify target user exists and is in the correct department
      const targetUser = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!targetUser) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (targetUser.departmentId !== step.departmentId) {
        return res.status(400).json({ 
          error: 'User must be in the same department as the workflow step' 
        });
      }

      const updatedStep = await prisma.workflowStep.update({
        where: { id: parseInt(stepId) },
        data: {
          assignedToId: userId
        },
        include: {
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          department: true
        }
      });

      // Create history entry
      await prisma.documentHistory.create({
        data: {
          documentId: step.documentId,
          action: 'ASSIGNED',
          description: `Workflow step assigned to ${targetUser.firstName} ${targetUser.lastName}`,
          performedById: req.user.id
        }
      });

      res.json({
        message: 'Workflow step assigned successfully',
        step: updatedStep
      });
    } catch (error) {
      console.error('Assign workflow step error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
