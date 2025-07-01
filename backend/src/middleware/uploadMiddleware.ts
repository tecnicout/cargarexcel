import multer from 'multer';
import { Request } from 'express';

// Configuración de Multer para carga de archivos
const storage = multer.memoryStorage();

// Filtro de archivos para solo permitir Excel
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Verificar extensión
  const allowedExtensions = ['.xlsx', '.xls'];
  const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
  
  if (!allowedExtensions.includes(fileExtension)) {
    return cb(new Error('Solo se permiten archivos Excel (.xlsx, .xls)'));
  }

  // Verificar MIME type
  const allowedMimeTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel'
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error('Tipo de archivo no válido. Solo se permiten archivos Excel'));
  }

  cb(null, true);
};

// Configuración de límites
const limits = {
  fileSize: 5 * 1024 * 1024, // 5MB
  files: 1 // Solo un archivo a la vez
};

// Middleware de Multer configurado
export const uploadExcelMiddleware = multer({
  storage,
  fileFilter,
  limits
}).single('file'); // 'file' es el nombre del campo en el formulario

// Middleware para manejo de errores de Multer
export const handleUploadErrors = (error: any, req: any, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        return res.status(400).json({
          success: false,
          message: 'Archivo demasiado grande',
          errors: ['El archivo no puede exceder 5MB']
        });
      case 'LIMIT_FILE_COUNT':
        return res.status(400).json({
          success: false,
          message: 'Demasiados archivos',
          errors: ['Solo se puede subir un archivo a la vez']
        });
      case 'LIMIT_UNEXPECTED_FILE':        return res.status(400).json({
          success: false,
          message: 'Campo de archivo inesperado',
          errors: ['Use el campo "file" para subir el archivo']
        });
      default:
        return res.status(400).json({
          success: false,
          message: 'Error en la carga del archivo',
          errors: [error.message]
        });
    }
  }

  // Error personalizado del fileFilter
  if (error.message.includes('Solo se permiten archivos Excel') || 
      error.message.includes('Tipo de archivo no válido')) {
    return res.status(400).json({
      success: false,
      message: 'Tipo de archivo no válido',
      errors: [error.message]
    });
  }

  // Otros errores
  return res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    errors: [error.message || 'Error desconocido']
  });
};
