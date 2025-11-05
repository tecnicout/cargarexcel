import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { WorkflowActionRequest, Permission } from '../types/dms.types';

const prisma = new PrismaClient();

/**
 * Start workflow for a document
 */
export const startWorkflow = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id: parseInt(id) },
      include: { currentDepartment: true }
    });

    if (!document) {
      res.status(404).json({
        success: false,
        message: 'Document not found'
      });
      return;
    }

    if (document.status !== 'DRAFT') {
      res.status(400).json({
        success: false,
        message: 'Workflow already started'
      });
      return;
    }

    // Get all departments ordered by workflow
    const departments = await prisma.department.findMany({
      where: { isActive: true },
      orderBy: { workflowOrder: 'asc' }
    });

    if (departments.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No departments configured'
      });
      return;
    }

    // Create workflow steps for all departments
    const workflowSteps = await Promise.all(
      departments.map((dept, index) =>
        prisma.workflowStep.create({
          data: {
            documentId: document.id,
            departmentId: dept.id,
            stepOrder: index + 1,
            status: index === 0 ? 'IN_PROGRESS' : 'PENDING'
          }
        })
      )
    );

    // Update document status and current department
    const updatedDocument = await prisma.document.update({
      where: { id: document.id },
      data: {
        status: 'IN_REVIEW',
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

    res.status(200).json({
      success: true,
      message: 'Workflow started successfully',
      data: updatedDocument
    });
  } catch (error) {
    console.error('Start workflow error:', error);
    res.status(500).json({
      success: false,
      message: 'Error starting workflow'
    });
  }
};

/**
 * Process workflow step (approve/reject/request changes)
 */
export const processWorkflowStep = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id, stepId } = req.params;
    const { decision, decisionNotes, assignToUserId }: WorkflowActionRequest = req.body;

    if (!decision) {
      res.status(400).json({
        success: false,
        message: 'Decision is required'
      });
      return;
    }

    const workflowStep = await prisma.workflowStep.findUnique({
      where: { id: parseInt(stepId) },
      include: {
        document: true,
        department: true
      }
    });

    if (!workflowStep || workflowStep.documentId !== parseInt(id)) {
      res.status(404).json({
        success: false,
        message: 'Workflow step not found'
      });
      return;
    }

    // Check if user has permission to process this step
    const canProcess = 
      req.user.departmentId === workflowStep.departmentId &&
      req.user.permissions.includes(Permission.DOCUMENT_APPROVE);

    if (!canProcess && !req.user.permissions.includes(Permission.SYSTEM_ADMIN)) {
      res.status(403).json({
        success: false,
        message: 'Access denied'
      });
      return;
    }

    if (workflowStep.status === 'APPROVED' || workflowStep.status === 'REJECTED') {
      res.status(400).json({
        success: false,
        message: 'Workflow step already processed'
      });
      return;
    }

    // Update workflow step
    const updatedStep = await prisma.workflowStep.update({
      where: { id: parseInt(stepId) },
      data: {
        status: decision === 'APPROVE' ? 'APPROVED' : decision === 'REJECT' ? 'REJECTED' : 'RETURNED',
        decision,
        decisionNotes,
        assignedToId: assignToUserId || req.user.id,
        completedAt: new Date()
      }
    });

    let updatedDocument;

    if (decision === 'APPROVE') {
      // Get next workflow step
      const nextStep = await prisma.workflowStep.findFirst({
        where: {
          documentId: workflowStep.documentId,
          stepOrder: workflowStep.stepOrder + 1
        }
      });

      if (nextStep) {
        // Move to next step
        await prisma.workflowStep.update({
          where: { id: nextStep.id },
          data: {
            status: 'IN_PROGRESS',
            startedAt: new Date()
          }
        });

        updatedDocument = await prisma.document.update({
          where: { id: workflowStep.documentId },
          data: {
            currentDepartmentId: nextStep.departmentId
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

        await prisma.documentHistory.create({
          data: {
            documentId: workflowStep.documentId,
            action: 'MOVED',
            description: `Document moved to ${nextStep.departmentId}`,
            performedById: req.user.id
          }
        });
      } else {
        // Workflow completed
        updatedDocument = await prisma.document.update({
          where: { id: workflowStep.documentId },
          data: {
            status: 'COMPLETED',
            completedAt: new Date()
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

        await prisma.documentHistory.create({
          data: {
            documentId: workflowStep.documentId,
            action: 'COMPLETED',
            description: 'Document workflow completed',
            performedById: req.user.id
          }
        });
      }
    } else if (decision === 'REJECT') {
      // Reject document
      updatedDocument = await prisma.document.update({
        where: { id: workflowStep.documentId },
        data: {
          status: 'REJECTED'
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

      await prisma.documentHistory.create({
        data: {
          documentId: workflowStep.documentId,
          action: 'REJECTED',
          description: `Document rejected at ${workflowStep.department.name}`,
          details: decisionNotes,
          performedById: req.user.id
        }
      });
    } else {
      // Request changes - return to previous step or creator
      const previousStep = await prisma.workflowStep.findFirst({
        where: {
          documentId: workflowStep.documentId,
          stepOrder: workflowStep.stepOrder - 1
        }
      });

      if (previousStep) {
        await prisma.workflowStep.update({
          where: { id: previousStep.id },
          data: {
            status: 'IN_PROGRESS'
          }
        });

        updatedDocument = await prisma.document.update({
          where: { id: workflowStep.documentId },
          data: {
            currentDepartmentId: previousStep.departmentId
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
      } else {
        updatedDocument = await prisma.document.update({
          where: { id: workflowStep.documentId },
          data: {
            status: 'DRAFT'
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
      }

      await prisma.documentHistory.create({
        data: {
          documentId: workflowStep.documentId,
          action: 'RETURNED',
          description: 'Changes requested',
          details: decisionNotes,
          performedById: req.user.id
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Workflow step processed successfully',
      data: updatedDocument
    });
  } catch (error) {
    console.error('Process workflow error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing workflow step'
    });
  }
};

/**
 * Add comment to workflow step
 */
export const addComment = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { id, stepId } = req.params;
    const { content, isInternal } = req.body;

    if (!content) {
      res.status(400).json({
        success: false,
        message: 'Comment content is required'
      });
      return;
    }

    const workflowStep = await prisma.workflowStep.findUnique({
      where: { id: parseInt(stepId) }
    });

    if (!workflowStep || workflowStep.documentId !== parseInt(id)) {
      res.status(404).json({
        success: false,
        message: 'Workflow step not found'
      });
      return;
    }

    const comment = await prisma.comment.create({
      data: {
        documentId: parseInt(id),
        workflowStepId: parseInt(stepId),
        userId: req.user.id,
        content,
        isInternal: isInternal || false
      },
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

    // Create history entry
    await prisma.documentHistory.create({
      data: {
        documentId: parseInt(id),
        action: 'COMMENTED',
        description: 'Comment added',
        performedById: req.user.id
      }
    });

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: comment
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding comment'
    });
  }
};
