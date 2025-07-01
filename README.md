# 🏢 Plataforma de Gestión de Empleados con Carga Excel

Una plataforma web moderna y profesional para gestionar información de empleados, con funcionalidad de carga masiva a través de archivos Excel, códigos únicos automáticos y una interfaz amigable.

## ✨ Características Principales

- 📊 **Carga masiva de Excel**: Importa empleados desde archivos .xlsx/.xls con validación automática
- 🔢 **Códigos únicos**: Generación automática de códigos únicos para cada empleado
- 👁️ **Vista previa**: Visualiza y valida los datos antes de procesar
- 📝 **Gestión manual**: Añade, edita y elimina empleados individualmente
- 🔍 **Búsqueda avanzada**: Busca por nombre, código, email o cualquier campo
- 📱 **Responsive**: Interfaz optimizada para desktop y móviles
- ⚡ **Tiempo real**: Actualizaciones automáticas sin recargar la página

## 🚀 Demo en Vivo

Con ambos servidores ejecutándose:
- **Frontend**: http://localhost:5174
- **Backend API**: http://localhost:3001
- **Documentación API**: http://localhost:3001/api

## 📋 Estado Actual

### ✅ Completado

- ✅ Arquitectura backend completa (Node.js + Express + Prisma + SQLite)
- ✅ API RESTful con validación de datos (Zod)
- ✅ Procesamiento completo de archivos Excel (SheetJS)
- ✅ Frontend moderno (React + TypeScript + Material-UI)
- ✅ Componente de carga Excel con drag & drop
- ✅ Vista previa de archivos antes de procesar
- ✅ Lista de empleados con paginación y búsqueda
- ✅ Códigos únicos automáticos para empleados
- ✅ Base de datos SQLite configurada y funcionando
- ✅ Servidores backend y frontend ejecutándose correctamente

### 🔄 En desarrollo / Siguiente

- 🔄 Formularios de empleado individuales
- 🔄 Detalles y edición de empleados
- 🔄 Historial de cargas y batches
- 🔄 Exportación de datos
- 🔄 Dashboard con estadísticas
- 🔄 Filtros avanzados

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** + **Express.js** - Servidor y API
- **TypeScript** - Tipado estático
- **Prisma** - ORM y migraciones
- **SQLite** - Base de datos (desarrollo)
- **Zod** - Validación de esquemas
- **SheetJS** - Procesamiento de Excel
- **Multer** - Carga de archivos

### Frontend
- **React 18** + **TypeScript** - UI framework
- **Vite** - Build tool
- **Material-UI (MUI)** - Componentes UI
- **React Router** - Navegación
- **Axios** - Cliente HTTP
- **React Dropzone** - Carga de archivos
- **Multer** para carga de archivos
- **SheetJS** para procesamiento Excel

### Base de Datos
- **PostgreSQL** para almacenamiento principal
- **Prisma** como ORM y migración

## 📁 Estructura del Proyecto

```
employee-management-platform/
├── backend/                 # Servidor Node.js
│   ├── src/
│   │   ├── controllers/     # Controladores de rutas
│   │   ├── middleware/      # Middleware personalizado
│   │   ├── routes/         # Definición de rutas
│   │   ├── services/       # Lógica de negocio
│   │   ├── utils/          # Utilidades
│   │   └── types/          # Tipos TypeScript
│   ├── prisma/             # Esquemas y migraciones
│   └── uploads/            # Archivos temporales
├── frontend/               # Aplicación React
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── pages/          # Páginas principales
│   │   ├── services/       # Servicios API
│   │   ├── types/          # Tipos TypeScript
│   │   └── utils/          # Utilidades
│   └── public/
└── docs/                   # Documentación
```

## 📋 Campos de Empleado

### Datos Principales
- **Número de documento de identidad** (único)
- **Nombre completo**
- **Empresa donde labora**
- **Cargo actual**
- **Fecha de ingreso**
- **Número de celular**
- **Correo electrónico**

### Historial Laboral
- **Historial de cargos**: Permite registrar múltiples cargos anteriores

## 📄 Formato de Excel Requerido

El archivo Excel debe contener las siguientes columnas en la primera fila:

| Columna A | Columna B | Columna C | Columna D | Columna E | Columna F | Columna G |
|-----------|-----------|-----------|-----------|-----------|-----------|-----------|
| documento_identidad | nombre_completo | empresa | cargo_actual | fecha_ingreso | celular | correo |

### Ejemplo de datos:
```
12345678    | Juan Pérez García      | TechCorp    | Desarrollador | 2023-01-15 | 3001234567 | juan@email.com
87654321    | María López Rodríguez  | InnovateSA  | Analista     | 2022-11-20 | 3007654321 | maria@email.com
```

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js (v18 o superior)
- PostgreSQL (v13 o superior)
- npm o yarn

### Pasos de Instalación

1. **Clonar repositorio**
   ```bash
   git clone <repository-url>
   cd employee-management-platform
   ```

2. **Instalar dependencias**
   ```bash
   npm run install-all
   ```

3. **Configurar variables de entorno**
   ```bash
   # En backend/.env
   DATABASE_URL="postgresql://usuario:password@localhost:5432/empleados_db"
   JWT_SECRET="tu-jwt-secret-muy-seguro"
   PORT=3001
   ```

4. **Configurar base de datos**
   ```bash
   npm run setup
   ```

5. **Iniciar aplicación**
   ```bash
   npm run dev
   ```

## 🌐 URLs de Acceso

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Documentación API**: http://localhost:3001/api-docs

## 📡 API Endpoints

### Empleados
- `GET /api/employees` - Listar todos los empleados
- `POST /api/employees` - Crear nuevo empleado
- `GET /api/employees/:id` - Obtener empleado por ID
- `PUT /api/employees/:id` - Actualizar empleado
- `DELETE /api/employees/:id` - Eliminar empleado

### Carga de Excel
- `POST /api/upload/excel` - Cargar archivo Excel
- `GET /api/upload/template` - Descargar plantilla Excel

### Historial de Cargos
- `GET /api/employees/:id/job-history` - Historial de un empleado
- `POST /api/employees/:id/job-history` - Agregar cargo al historial

## 🔒 Seguridad

- Validación de datos en frontend y backend
- Sanitización de archivos Excel
- Autenticación JWT
- Validación de tipos de archivo
- Límites de tamaño de archivo
- Rate limiting en API

## 🧪 Testing

```bash
# Ejecutar tests backend
cd backend && npm test

# Ejecutar tests frontend
cd frontend && npm test
```

## 📦 Producción

### Build para producción
```bash
npm run build
```

### Despliegue
1. Configurar variables de entorno de producción
2. Ejecutar migraciones de base de datos
3. Construir aplicación
4. Iniciar servidor

```bash
npm start
```

## 📄 Licencia

MIT License - ver archivo LICENSE para más detalles.

## 👥 Contribución

1. Fork del proyecto
2. Crear branch de feature
3. Commit de cambios
4. Push al branch
5. Crear Pull Request

## 📞 Soporte

Para soporte técnico, contactar al equipo de desarrollo.
