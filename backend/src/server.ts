import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import employeeRoutes from './routes/employeeRoutes';
import uploadRoutes from './routes/uploadRoutes';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '15') * 60 * 1000, // 15 minutos por defecto
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'), // 100 requests por ventana por defecto
  message: {
    success: false,
    message: 'Demasiadas solicitudes desde esta IP',
    errors: ['Inténtelo de nuevo más tarde']
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Middleware de seguridad
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configurado para desarrollo y producción
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://tu-dominio.com'] 
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
app.use('/api', limiter);

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Rutas de API
app.use('/api/employees', employeeRoutes);
app.use('/api/upload', uploadRoutes);

// Documentación de API simple
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'API de Gestión de Empleados',
    version: '1.0.0',
    endpoints: {
      employees: {
        'GET /api/employees': 'Listar empleados',
        'POST /api/employees': 'Crear empleado',
        'GET /api/employees/:id': 'Obtener empleado por ID',
        'PUT /api/employees/:id': 'Actualizar empleado',
        'DELETE /api/employees/:id': 'Eliminar empleado',
        'GET /api/employees/statistics': 'Estadísticas de empleados'
      },
      upload: {
        'POST /api/upload/excel': 'Cargar archivo Excel',
        'GET /api/upload/template': 'Descargar plantilla Excel',
        'GET /api/upload/batches': 'Listar batches de carga',
        'GET /api/upload/batches/:id': 'Obtener batch por ID'
      }
    }
  });
});

// Middleware para rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    errors: [`La ruta ${req.originalUrl} no existe`]
  });
});

// Middleware de manejo de errores global
app.use((error: any, req: any, res: any, next: any) => {
  console.error('Error no manejado:', error);

  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    errors: [process.env.NODE_ENV === 'development' ? error.message : 'Error interno']
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor iniciado en puerto ${PORT}`);
  console.log(`📖 Documentación API: http://localhost:${PORT}/api`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
});

// Manejo graceful de cierre
process.on('SIGTERM', () => {
  console.log('SIGTERM recibido. Cerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT recibido. Cerrando servidor...');
  process.exit(0);
});

export default app;
