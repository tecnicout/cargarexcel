import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateDepartmentRequest, CreateRoleRequest } from '../types/dms.types';
import { hashPassword } from '../utils/auth.utils';

const prisma = new PrismaClient();

// ============================================
// DEPARTMENT MANAGEMENT
// ============================================

export const getDepartments = async (req: Request, res: Response): Promise<void> => {
  try {
    const departments = await prisma.department.findMany({
      orderBy: { workflowOrder: 'asc' },
      include: {
        _count: {
          select: {
            users: true,
            documents: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      data: departments
    });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching departments'
    });
  }
};

export const createDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, code, workflowOrder }: CreateDepartmentRequest = req.body;

    if (!name || !code || workflowOrder === undefined) {
      res.status(400).json({
        success: false,
        message: 'Name, code, and workflow order are required'
      });
      return;
    }

    const department = await prisma.department.create({
      data: {
        name,
        description,
        code,
        workflowOrder
      }
    });

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    });
  } catch (error: any) {
    console.error('Create department error:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Department with this name or code already exists'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error creating department'
      });
    }
  }
};

export const updateDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const department = await prisma.department.update({
      where: { id: parseInt(id) },
      data: updates
    });

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: department
    });
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating department'
    });
  }
};

export const deleteDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.department.delete({
      where: { id: parseInt(id) }
    });

    res.status(200).json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting department'
    });
  }
};

// ============================================
// ROLE MANAGEMENT
// ============================================

export const getRoles = async (req: Request, res: Response): Promise<void> => {
  try {
    const roles = await prisma.role.findMany({
      include: {
        _count: {
          select: {
            users: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      data: roles
    });
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching roles'
    });
  }
};

export const createRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, displayName, description, permissions }: CreateRoleRequest = req.body;

    if (!name || !displayName || !permissions) {
      res.status(400).json({
        success: false,
        message: 'Name, display name, and permissions are required'
      });
      return;
    }

    const role = await prisma.role.create({
      data: {
        name,
        displayName,
        description,
        permissions: JSON.stringify(permissions)
      }
    });

    res.status(201).json({
      success: true,
      message: 'Role created successfully',
      data: role
    });
  } catch (error: any) {
    console.error('Create role error:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Role with this name already exists'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error creating role'
      });
    }
  }
};

export const updateRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, displayName, description, permissions } = req.body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (displayName) updateData.displayName = displayName;
    if (description !== undefined) updateData.description = description;
    if (permissions) updateData.permissions = JSON.stringify(permissions);

    const role = await prisma.role.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    res.status(200).json({
      success: true,
      message: 'Role updated successfully',
      data: role
    });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating role'
    });
  }
};

export const deleteRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.role.delete({
      where: { id: parseInt(id) }
    });

    res.status(200).json({
      success: true,
      message: 'Role deleted successfully'
    });
  } catch (error) {
    console.error('Delete role error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting role'
    });
  }
};

// ============================================
// USER MANAGEMENT
// ============================================

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      include: {
        role: true,
        department: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Remove password from response
    const usersWithoutPassword = users.map(({ password, ...user }) => user);

    res.status(200).json({
      success: true,
      data: usersWithoutPassword
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
};

export const getUserById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      include: {
        role: true,
        department: true
      }
    });

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    const { password, ...userWithoutPassword } = user;

    res.status(200).json({
      success: true,
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user'
    });
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { email, firstName, lastName, roleId, departmentId, isActive, password } = req.body;

    const updateData: any = {};
    if (email) updateData.email = email;
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (roleId) updateData.roleId = roleId;
    if (departmentId !== undefined) updateData.departmentId = departmentId;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (password) updateData.password = await hashPassword(password);

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        role: true,
        department: true
      }
    });

    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user'
    });
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user'
    });
  }
};

// ============================================
// DASHBOARD STATISTICS
// ============================================

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const [
      totalDocuments,
      draftDocuments,
      inReviewDocuments,
      completedDocuments,
      totalUsers,
      totalDepartments,
      myDocuments,
      myPendingTasks
    ] = await Promise.all([
      prisma.document.count(),
      prisma.document.count({ where: { status: 'DRAFT' } }),
      prisma.document.count({ where: { status: 'IN_REVIEW' } }),
      prisma.document.count({ where: { status: 'COMPLETED' } }),
      prisma.user.count(),
      prisma.department.count(),
      prisma.document.count({ where: { createdById: req.user.id } }),
      req.user.departmentId
        ? prisma.workflowStep.count({
            where: {
              departmentId: req.user.departmentId,
              status: 'IN_PROGRESS'
            }
          })
        : 0
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalDocuments,
        draftDocuments,
        inReviewDocuments,
        completedDocuments,
        totalUsers,
        totalDepartments,
        myDocuments,
        myPendingTasks
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics'
    });
  }
};
