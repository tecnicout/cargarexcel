# 🔧 Documentación Técnica

## 📊 Arquitectura del Sistema

### Stack Tecnológico

#### Backend
- **Framework**: Node.js + Express + TypeScript
- **Base de Datos**: PostgreSQL con Prisma ORM
- **Autenticación**: JWT (preparado para implementar)
- **Validación**: Zod para validación de esquemas
- **Procesamiento Excel**: SheetJS (xlsx)
- **Seguridad**: Helmet, CORS, Rate Limiting
- **Logging**: Morgan
- **Carga de Archivos**: Multer

#### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Library**: Material-UI (MUI)
- **Routing**: React Router DOM
- **Formularios**: React Hook Form
- **HTTP Client**: Axios
- **Notificaciones**: React Hot Toast
- **Gráficos**: Recharts
- **Fechas**: Day.js

### Estructura de Directorios

```
employee-management-platform/
├── backend/                     # Servidor API
│   ├── src/
│   │   ├── controllers/         # Controladores de rutas
│   │   ├── middleware/          # Middleware personalizado
│   │   ├── routes/             # Definición de rutas
│   │   ├── services/           # Lógica de negocio
│   │   ├── types/              # Tipos TypeScript
│   │   ├── utils/              # Utilidades
│   │   └── server.ts           # Punto de entrada
│   ├── prisma/
│   │   └── schema.prisma       # Esquema de base de datos
│   ├── uploads/                # Archivos temporales
│   └── dist/                   # Build de producción
├── frontend/                   # Aplicación React
│   ├── src/
│   │   ├── components/         # Componentes reutilizables
│   │   ├── pages/              # Páginas de la aplicación
│   │   ├── services/           # Servicios API
│   │   ├── types/              # Tipos TypeScript
│   │   ├── utils/              # Utilidades
│   │   ├── App.tsx             # Componente principal
│   │   └── main.tsx            # Punto de entrada
│   ├── public/                 # Archivos estáticos
│   └── dist/                   # Build de producción
├── docs/                       # Documentación
├── scripts/                    # Scripts de automatización
└── package.json                # Configuración principal
```

## 🗃️ Base de Datos

### Modelo de Datos

#### Empleados (employees)
```sql
- id: SERIAL PRIMARY KEY
- employeeCode: VARCHAR(50) UNIQUE  -- Código autogenerado
- documentNumber: VARCHAR(20) UNIQUE
- fullName: VARCHAR(100)
- company: VARCHAR(100)
- currentPosition: VARCHAR(100)
- startDate: DATE
- phoneNumber: VARCHAR(20)
- email: VARCHAR(100) UNIQUE
- isActive: BOOLEAN DEFAULT true
- createdAt: TIMESTAMP
- updatedAt: TIMESTAMP
- uploadBatchId: INTEGER (FK)
```

#### Historial Laboral (job_history)
```sql
- id: SERIAL PRIMARY KEY
- employeeId: INTEGER (FK)
- position: VARCHAR(100)
- company: VARCHAR(100)
- startDate: DATE
- endDate: DATE (nullable)
- description: TEXT (nullable)
- createdAt: TIMESTAMP
- updatedAt: TIMESTAMP
```

#### Batches de Carga (upload_batches)
```sql
- id: SERIAL PRIMARY KEY
- fileName: VARCHAR(255)
- fileSize: INTEGER
- totalRecords: INTEGER
- successfulRecords: INTEGER
- failedRecords: INTEGER
- status: ENUM (PENDING, COMPLETED, FAILED, PARTIAL)
- uploadedAt: TIMESTAMP
- processedAt: TIMESTAMP (nullable)
- errorLog: JSON (nullable)
```

## 🔌 API Endpoints

### Empleados

#### `GET /api/employees`
Listar empleados con filtros y paginación

**Query Parameters:**
- `page`: Número de página (default: 1)
- `limit`: Registros por página (default: 10)
- `search`: Término de búsqueda
- `company`: Filtrar por empresa
- `position`: Filtrar por cargo
- `sortBy`: Campo de ordenamiento
- `sortOrder`: Orden (asc/desc)

**Respuesta:**
```json
{
  "success": true,
  "message": "Empleados obtenidos exitosamente",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

#### `POST /api/employees`
Crear nuevo empleado

**Body:**
```json
{
  "documentNumber": "12345678",
  "fullName": "Juan Pérez",
  "company": "TechCorp",
  "currentPosition": "Desarrollador",
  "startDate": "2023-01-15",
  "phoneNumber": "3001234567",
  "email": "juan@techcorp.com"
}
```

#### `GET /api/employees/:id`
Obtener empleado por ID

#### `PUT /api/employees/:id`
Actualizar empleado

#### `DELETE /api/employees/:id`
Eliminar empleado (soft delete)

#### `GET /api/employees/statistics`
Obtener estadísticas de empleados

### Carga de Archivos

#### `POST /api/upload/excel`
Cargar archivo Excel

**Form Data:**
- `excel`: Archivo Excel (.xlsx, .xls)

#### `GET /api/upload/template`
Descargar plantilla Excel

#### `GET /api/upload/batches`
Listar batches de carga

#### `GET /api/upload/batches/:id`
Obtener información de un batch

## 🔧 Configuración

### Variables de Entorno

#### Backend (.env)
```bash
# Base de datos
DATABASE_URL="postgresql://user:pass@localhost:5432/db"

# Servidor
PORT=3001
NODE_ENV=development

# Seguridad
JWT_SECRET="your-jwt-secret"

# Archivos
MAX_FILE_SIZE=5242880  # 5MB
ALLOWED_FILE_TYPES=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel

# Rate Limiting
RATE_LIMIT_WINDOW=15  # minutos
RATE_LIMIT_MAX=100    # requests
```

### Configuración de Prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

## 🔐 Seguridad

### Implementaciones de Seguridad

1. **Rate Limiting**: 100 requests por 15 minutos por IP
2. **Helmet**: Headers de seguridad HTTP
3. **CORS**: Configurado para dominios específicos
4. **Validación de datos**: Zod para validación estricta
5. **Sanitización de archivos**: Validación de tipo y tamaño
6. **SQL Injection Protection**: Prisma ORM con queries preparadas

### Validaciones de Archivos Excel

- **Tipos permitidos**: .xlsx, .xls
- **Tamaño máximo**: 5MB
- **Validación de estructura**: Columnas requeridas
- **Sanitización de datos**: Limpieza de caracteres especiales

## 📊 Procesamiento de Excel

### Formato Requerido

El archivo Excel debe tener las siguientes columnas en la primera fila:

| Columna | Nombre Esperado | Tipo | Requerido |
|---------|----------------|------|-----------|
| A | documento_identidad | Texto | Sí |
| B | nombre_completo | Texto | Sí |
| C | empresa | Texto | Sí |
| D | cargo_actual | Texto | Sí |
| E | fecha_ingreso | Fecha | Sí |
| F | celular | Texto | Sí |
| G | correo | Email | Sí |

### Proceso de Validación

1. **Validación de archivo**: Tipo, tamaño, existencia
2. **Validación de estructura**: Columnas requeridas
3. **Validación de datos**: Formato de cada campo
4. **Detección de duplicados**: Documento e email únicos
5. **Procesamiento por lotes**: Manejo de errores parciales

## 🚀 Despliegue

### Desarrollo

```bash
# Instalar dependencias
npm run install-all

# Configurar base de datos
cd backend && npx prisma db push

# Iniciar en modo desarrollo
npm run dev
```

### Producción

```bash
# Build
npm run build

# Configurar variables de entorno de producción
cp backend/.env.example backend/.env.production

# Iniciar en producción
npm start
```

### Docker (Opcional)

```dockerfile
# Dockerfile para backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

## 📈 Monitoreo y Logs

### Logs del Sistema

- **Morgan**: Logs HTTP en desarrollo/producción
- **Console**: Logs de aplicación
- **Prisma**: Logs de base de datos
- **Error Handling**: Captura global de errores

### Métricas

- Estadísticas de empleados
- Estadísticas de cargas
- Performance de archivos Excel
- Errores de validación

## 🔄 Mantenimiento

### Backup de Base de Datos

```bash
# Backup
pg_dump -U usuario -d empleados_db > backup.sql

# Restore
psql -U usuario -d empleados_db < backup.sql
```

### Limpieza de Archivos Temporales

```bash
# Limpiar uploads antiguos
find backend/uploads -type f -mtime +7 -delete
```

### Actualizaciones de Dependencias

```bash
# Verificar actualizaciones
npm outdated

# Actualizar dependencias
npm update
```

## 🐛 Debugging

### Logs Útiles

```bash
# Logs de desarrollo
npm run dev

# Logs de base de datos
cd backend && npx prisma studio

# Logs de red (frontend)
# Abrir DevTools > Network
```

### Problemas Comunes

1. **Error de conexión DB**: Verificar DATABASE_URL
2. **Puerto ocupado**: Cambiar PORT en .env
3. **Archivos grandes**: Ajustar MAX_FILE_SIZE
4. **CORS errors**: Verificar configuración de CORS

## 📚 Documentación Adicional

- [Prisma Docs](https://www.prisma.io/docs/)
- [Express.js](https://expressjs.com/)
- [React](https://react.dev/)
- [Material-UI](https://mui.com/)
- [TypeScript](https://www.typescriptlang.org/)

## 🤝 Contribución

Para contribuir al proyecto:

1. Fork del repositorio
2. Crear branch de feature
3. Implementar cambios con tests
4. Crear Pull Request
5. Review y merge

---

*Documentación actualizada - Versión 1.0.0*
