import { Router } from 'express';
import { uploadController } from '../controllers/uploadController';
import { uploadExcelMiddleware, handleUploadErrors } from '../middleware/uploadMiddleware';

const router = Router();

// Ruta para vista previa del archivo Excel
router.post(
  '/preview',
  uploadExcelMiddleware,
  handleUploadErrors,
  uploadController.previewExcel.bind(uploadController)
);

// Ruta para cargar archivo Excel
router.post(
  '/excel',
  uploadExcelMiddleware,
  handleUploadErrors,
  uploadController.uploadExcel.bind(uploadController)
);

// Ruta para descargar plantilla Excel
router.get('/template', uploadController.downloadTemplate.bind(uploadController));

// Rutas para gestión de batches
router.get('/batches', uploadController.getUploadBatches.bind(uploadController));
router.get('/batches/statistics', uploadController.getUploadStatistics.bind(uploadController));
router.get('/batches/:id', uploadController.getUploadBatch.bind(uploadController));
router.post('/batches/:id/retry', uploadController.retryFailedBatch.bind(uploadController));

export default router;
