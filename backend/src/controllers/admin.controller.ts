import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { CreateDepartmentDto, CreateRoleDto, CreateUserDto } from '../types/dms.types';

const prisma = new PrismaClient();

export class AdminController {
  // ============ DEPARTMENT MANAGEMENT ============
  
  async createDepartment(req: Request, res: Response) {
    try {
      const { name, description, code, workflowOrder }: CreateDepartmentDto = req.body;

      if (!name || !code || workflowOrder === undefined) {
        return res.status(400).json({ error: 'Name, code, and workflow order are required' });
      }

      const department = await prisma.department.create({
        data: {
          name,
          description: description || null,
          code,
          workflowOrder
        }
      });

      res.status(201).json({
        message: 'Department created successfully',
        department
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        return res.status(409).json({ error: 'Department name or code already exists' });
      }
      console.error('Create department error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getDepartments(req: Request, res: Response) {
    try {
      const departments = await prisma.department.findMany({
        include: {
          _count: {
            select: {
              users: true,
              documents: true
            }
          }
        },
        orderBy: {
          workflowOrder: 'asc'
        }
      });

      res.json({ departments });
    } catch (error) {
      console.error('Get departments error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateDepartment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, description, code, workflowOrder, isActive } = req.body;

      const department = await prisma.department.update({
        where: { id: parseInt(id) },
        data: {
          name: name || undefined,
          description: description !== undefined ? description : undefined,
          code: code || undefined,
          workflowOrder: workflowOrder !== undefined ? workflowOrder : undefined,
          isActive: isActive !== undefined ? isActive : undefined
        }
      });

      res.json({
        message: 'Department updated successfully',
        department
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Department not found' });
      }
      console.error('Update department error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteDepartment(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Check if department has users or documents
      const department = await prisma.department.findUnique({
        where: { id: parseInt(id) },
        include: {
          _count: {
            select: {
              users: true,
              documents: true
            }
          }
        }
      });

      if (!department) {
        return res.status(404).json({ error: 'Department not found' });
      }

      if (department._count.users > 0 || department._count.documents > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete department with users or documents. Deactivate it instead.' 
        });
      }

      await prisma.department.delete({
        where: { id: parseInt(id) }
      });

      res.json({ message: 'Department deleted successfully' });
    } catch (error) {
      console.error('Delete department error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // ============ ROLE MANAGEMENT ============

  async createRole(req: Request, res: Response) {
    try {
      const { name, displayName, description, permissions }: CreateRoleDto = req.body;

      if (!name || !displayName || !permissions) {
        return res.status(400).json({ error: 'Name, display name, and permissions are required' });
      }

      const role = await prisma.role.create({
        data: {
          name,
          displayName,
          description: description || null,
          permissions: JSON.stringify(permissions)
        }
      });

      res.status(201).json({
        message: 'Role created successfully',
        role: {
          ...role,
          permissions: JSON.parse(role.permissions)
        }
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        return res.status(409).json({ error: 'Role name already exists' });
      }
      console.error('Create role error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getRoles(req: Request, res: Response) {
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

      const rolesWithParsedPermissions = roles.map(role => ({
        ...role,
        permissions: JSON.parse(role.permissions)
      }));

      res.json({ roles: rolesWithParsedPermissions });
    } catch (error) {
      console.error('Get roles error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateRole(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, displayName, description, permissions } = req.body;

      const role = await prisma.role.update({
        where: { id: parseInt(id) },
        data: {
          name: name || undefined,
          displayName: displayName || undefined,
          description: description !== undefined ? description : undefined,
          permissions: permissions ? JSON.stringify(permissions) : undefined
        }
      });

      res.json({
        message: 'Role updated successfully',
        role: {
          ...role,
          permissions: JSON.parse(role.permissions)
        }
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Role not found' });
      }
      console.error('Update role error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteRole(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Check if role has users
      const role = await prisma.role.findUnique({
        where: { id: parseInt(id) },
        include: {
          _count: {
            select: {
              users: true
            }
          }
        }
      });

      if (!role) {
        return res.status(404).json({ error: 'Role not found' });
      }

      if (role._count.users > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete role with assigned users' 
        });
      }

      await prisma.role.delete({
        where: { id: parseInt(id) }
      });

      res.json({ message: 'Role deleted successfully' });
    } catch (error) {
      console.error('Delete role error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // ============ USER MANAGEMENT ============

  async getUsers(req: Request, res: Response) {
    try {
      const users = await prisma.user.findMany({
        include: {
          role: true,
          department: true,
          _count: {
            select: {
              documentsCreated: true,
              comments: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      const usersWithoutPassword = users.map(({ password, ...user }) => ({
        ...user,
        role: {
          ...user.role,
          permissions: JSON.parse(user.role.permissions)
        }
      }));

      res.json({ users: usersWithoutPassword });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getUserById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const user = await prisma.user.findUnique({
        where: { id: parseInt(id) },
        include: {
          role: true,
          department: true,
          _count: {
            select: {
              documentsCreated: true,
              comments: true,
              workflowStepsAssigned: true
            }
          }
        }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const { password, ...userWithoutPassword } = user;

      res.json({
        user: {
          ...userWithoutPassword,
          role: {
            ...user.role,
            permissions: JSON.parse(user.role.permissions)
          }
        }
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { email, firstName, lastName, roleId, departmentId, isActive, password } = req.body;

      const updateData: any = {
        email: email || undefined,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        roleId: roleId || undefined,
        departmentId: departmentId !== undefined ? departmentId : undefined,
        isActive: isActive !== undefined ? isActive : undefined
      };

      // Hash new password if provided
      if (password) {
        updateData.password = await bcrypt.hash(password, 10);
      }

      const user = await prisma.user.update({
        where: { id: parseInt(id) },
        data: updateData,
        include: {
          role: true,
          department: true
        }
      });

      const { password: _, ...userWithoutPassword } = user;

      res.json({
        message: 'User updated successfully',
        user: userWithoutPassword
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'User not found' });
      }
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteUser(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Check if user has created documents
      const user = await prisma.user.findUnique({
        where: { id: parseInt(id) },
        include: {
          _count: {
            select: {
              documentsCreated: true
            }
          }
        }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (user._count.documentsCreated > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete user with created documents. Deactivate instead.' 
        });
      }

      await prisma.user.delete({
        where: { id: parseInt(id) }
      });

      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // ============ STATISTICS ============

  async getStatistics(req: Request, res: Response) {
    try {
      const [
        totalUsers,
        totalDocuments,
        totalDepartments,
        totalRoles,
        documentsByStatus,
        documentsByDepartment
      ] = await Promise.all([
        prisma.user.count({ where: { isActive: true } }),
        prisma.document.count(),
        prisma.department.count({ where: { isActive: true } }),
        prisma.role.count(),
        prisma.document.groupBy({
          by: ['status'],
          _count: true
        }),
        prisma.document.groupBy({
          by: ['currentDepartmentId'],
          _count: true
        })
      ]);

      res.json({
        statistics: {
          totalUsers,
          totalDocuments,
          totalDepartments,
          totalRoles,
          documentsByStatus,
          documentsByDepartment
        }
      });
    } catch (error) {
      console.error('Get statistics error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
