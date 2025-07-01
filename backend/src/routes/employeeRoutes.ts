import { Router } from 'express';
import { employeeController } from '../controllers/employeeController';

const router = Router();

// Rutas para empleados
router.post('/', employeeController.createEmployee.bind(employeeController));
router.get('/', employeeController.getEmployees.bind(employeeController));
router.get('/statistics', employeeController.getStatistics.bind(employeeController));
router.get('/code/:code', employeeController.getEmployeeByCode.bind(employeeController));
router.get('/:id', employeeController.getEmployeeById.bind(employeeController));
router.put('/:id', employeeController.updateEmployee.bind(employeeController));
router.delete('/:id', employeeController.deleteEmployee.bind(employeeController));

// Rutas para historial laboral
router.post('/:id/job-history', employeeController.addJobHistory.bind(employeeController));
router.get('/:id/job-history', employeeController.getJobHistory.bind(employeeController));

export default router;
