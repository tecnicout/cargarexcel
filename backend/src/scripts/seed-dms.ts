import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { Permission } from '../types/dms.types';

const prisma = new PrismaClient();

async function seedDMS() {
  console.log('🌱 Seeding DMS data...');

  try {
    // Create default roles
    console.log('Creating roles...');
    
    const adminRole = await prisma.role.upsert({
      where: { name: 'ADMIN' },
      update: {},
      create: {
        name: 'ADMIN',
        displayName: 'Administrator',
        description: 'Full system access',
        permissions: JSON.stringify([
          Permission.CREATE_DOCUMENT,
          Permission.VIEW_DOCUMENT,
          Permission.EDIT_DOCUMENT,
          Permission.DELETE_DOCUMENT,
          Permission.APPROVE_DOCUMENT,
          Permission.MANAGE_USERS,
          Permission.VIEW_USERS,
          Permission.MANAGE_DEPARTMENTS,
          Permission.VIEW_DEPARTMENTS,
          Permission.MANAGE_ROLES,
          Permission.VIEW_ROLES,
          Permission.VIEW_REPORTS,
          Permission.MANAGE_SYSTEM
        ])
      }
    });

    const managerRole = await prisma.role.upsert({
      where: { name: 'MANAGER' },
      update: {},
      create: {
        name: 'MANAGER',
        displayName: 'Manager',
        description: 'Department manager with approval rights',
        permissions: JSON.stringify([
          Permission.CREATE_DOCUMENT,
          Permission.VIEW_DOCUMENT,
          Permission.EDIT_DOCUMENT,
          Permission.APPROVE_DOCUMENT,
          Permission.VIEW_USERS,
          Permission.VIEW_DEPARTMENTS,
          Permission.VIEW_REPORTS
        ])
      }
    });

    const userRole = await prisma.role.upsert({
      where: { name: 'USER' },
      update: {},
      create: {
        name: 'USER',
        displayName: 'User',
        description: 'Standard user with document access',
        permissions: JSON.stringify([
          Permission.CREATE_DOCUMENT,
          Permission.VIEW_DOCUMENT,
          Permission.EDIT_DOCUMENT,
          Permission.VIEW_DEPARTMENTS
        ])
      }
    });

    const viewerRole = await prisma.role.upsert({
      where: { name: 'VIEWER' },
      update: {},
      create: {
        name: 'VIEWER',
        displayName: 'Viewer',
        description: 'Read-only access',
        permissions: JSON.stringify([
          Permission.VIEW_DOCUMENT,
          Permission.VIEW_DEPARTMENTS
        ])
      }
    });

    console.log('✅ Roles created');

    // Create default departments
    console.log('Creating departments...');

    const departments = [
      { name: 'Recursos Humanos', code: 'RH', workflowOrder: 1, description: 'Gestión de personal y recursos humanos' },
      { name: 'Finanzas', code: 'FIN', workflowOrder: 2, description: 'Gestión financiera y contable' },
      { name: 'Legal', code: 'LEG', workflowOrder: 3, description: 'Asesoría legal y cumplimiento' },
      { name: 'Operaciones', code: 'OPS', workflowOrder: 4, description: 'Operaciones y logística' },
      { name: 'Dirección General', code: 'DG', workflowOrder: 5, description: 'Dirección ejecutiva' }
    ];

    for (const dept of departments) {
      await prisma.department.upsert({
        where: { code: dept.code },
        update: {},
        create: dept
      });
    }

    console.log('✅ Departments created');

    // Create admin user
    console.log('Creating admin user...');

    const hashedPassword = await bcrypt.hash('admin123', 10);

    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@dms.com' },
      update: {},
      create: {
        email: 'admin@dms.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'System',
        roleId: adminRole.id,
        isActive: true
      }
    });

    console.log('✅ Admin user created');
    console.log('\n📧 Admin credentials:');
    console.log('   Email: admin@dms.com');
    console.log('   Password: admin123');

    // Create sample users for each department
    console.log('\nCreating sample users...');

    const rhDept = await prisma.department.findUnique({ where: { code: 'RH' } });
    const finDept = await prisma.department.findUnique({ where: { code: 'FIN' } });
    const legDept = await prisma.department.findUnique({ where: { code: 'LEG' } });

    if (rhDept) {
      await prisma.user.upsert({
        where: { email: 'rh.manager@dms.com' },
        update: {},
        create: {
          email: 'rh.manager@dms.com',
          password: await bcrypt.hash('password123', 10),
          firstName: 'María',
          lastName: 'García',
          roleId: managerRole.id,
          departmentId: rhDept.id,
          isActive: true
        }
      });
    }

    if (finDept) {
      await prisma.user.upsert({
        where: { email: 'fin.manager@dms.com' },
        update: {},
        create: {
          email: 'fin.manager@dms.com',
          password: await bcrypt.hash('password123', 10),
          firstName: 'Carlos',
          lastName: 'Rodríguez',
          roleId: managerRole.id,
          departmentId: finDept.id,
          isActive: true
        }
      });
    }

    if (legDept) {
      await prisma.user.upsert({
        where: { email: 'legal.user@dms.com' },
        update: {},
        create: {
          email: 'legal.user@dms.com',
          password: await bcrypt.hash('password123', 10),
          firstName: 'Ana',
          lastName: 'Martínez',
          roleId: userRole.id,
          departmentId: legDept.id,
          isActive: true
        }
      });
    }

    console.log('✅ Sample users created');
    console.log('\n📧 Sample user credentials:');
    console.log('   RH Manager: rh.manager@dms.com / password123');
    console.log('   Finance Manager: fin.manager@dms.com / password123');
    console.log('   Legal User: legal.user@dms.com / password123');

    console.log('\n✨ DMS seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding DMS:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedDMS()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
