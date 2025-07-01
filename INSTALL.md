# 🚀 Guía de Instalación y Configuración

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** v18 o superior
- **npm** v8 o superior (o yarn)
- **PostgreSQL** v13 o superior
- **Git** (opcional, para clonar el repositorio)

## 🔧 Instalación Paso a Paso

### 1. Preparar el Proyecto

```bash
# Si tienes el proyecto en git
git clone <repository-url>
cd employee-management-platform

# O crear el directorio y copiar archivos
mkdir employee-management-platform
cd employee-management-platform
```

### 2. Instalar Dependencias

```bash
# Instalar dependencias del proyecto principal y sub-proyectos
npm run install-all

# O instalar manualmente:
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 3. Configurar Base de Datos

#### 3.1 Crear Base de Datos en PostgreSQL

```sql
-- Conectarse a PostgreSQL como administrador
psql -U postgres

-- Crear usuario y base de datos
CREATE USER empleados_user WITH PASSWORD 'empleados_password';
CREATE DATABASE empleados_db OWNER empleados_user;
GRANT ALL PRIVILEGES ON DATABASE empleados_db TO empleados_user;
\q
```

#### 3.2 Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cd backend
cp .env.example .env

# Editar .env con los datos correctos
DATABASE_URL="postgresql://empleados_user:empleados_password@localhost:5432/empleados_db"
JWT_SECRET="tu-jwt-secret-muy-seguro"
PORT=3001
NODE_ENV=development
```

### 4. Configurar Prisma y Base de Datos

```bash
cd backend

# Generar cliente Prisma
npx prisma generate

# Ejecutar migraciones (crear tablas)
npx prisma db push

# Opcional: Ver la base de datos en Prisma Studio
npx prisma studio
```

### 5. Iniciar la Aplicación

#### Desarrollo (ambos servidores)
```bash
# Desde la raíz del proyecto
npm run dev
```

#### O iniciar por separado

**Backend:**
```bash
cd backend
npm run dev
# Servidor corriendo en http://localhost:3001
```

**Frontend:**
```bash
cd frontend
npm run dev
# Aplicación corriendo en http://localhost:5173
```

## 🌐 URLs de Acceso

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **API Docs**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/health

## 📝 Verificación de Instalación

### 1. Verificar Backend

```bash
# Test de salud del backend
curl http://localhost:3001/health

# Debería responder:
{
  "success": true,
  "message": "Servidor funcionando correctamente",
  "timestamp": "2024-XX-XXTXX:XX:XX.XXXZ",
  "environment": "development"
}
```

### 2. Verificar Frontend

- Abrir http://localhost:5173 en el navegador
- Debería mostrar la interfaz de la aplicación

### 3. Verificar Base de Datos

```bash
cd backend
npx prisma studio
```

## 🗃️ Estructura de la Base de Datos

La aplicación creará automáticamente las siguientes tablas:

- `employees` - Información principal de empleados
- `job_history` - Historial laboral de empleados
- `upload_batches` - Registro de cargas de Excel
- `system_logs` - Logs del sistema
- `system_config` - Configuración del sistema

## 🔧 Comandos Útiles

### Backend
```bash
cd backend

# Desarrollo
npm run dev

# Build para producción
npm run build

# Iniciar en producción
npm start

# Prisma
npm run prisma:generate  # Generar cliente
npm run prisma:push     # Aplicar esquema a DB
npm run prisma:studio   # Abrir Prisma Studio

# Tests
npm test
```

### Frontend
```bash
cd frontend

# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview

# Linting
npm run lint
```

### Proyecto Principal
```bash
# Instalar todas las dependencias
npm run install-all

# Desarrollo (ambos servidores)
npm run dev

# Build completo
npm run build

# Producción
npm start

# Setup inicial completo
npm run setup
```

## 🐛 Solución de Problemas

### Error de Conexión a Base de Datos

1. Verificar que PostgreSQL esté corriendo
2. Verificar credenciales en `.env`
3. Verificar que la base de datos existe

```bash
# Verificar servicio PostgreSQL
# Windows
net start postgresql-x64-13

# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql
```

### Error de Puertos Ocupados

```bash
# Verificar qué proceso usa el puerto
# Windows
netstat -ano | findstr :3001

# macOS/Linux
lsof -i :3001

# Cambiar puerto en archivos de configuración si es necesario
```

### Error de Permisos de Archivos

```bash
# Verificar permisos de directorio uploads
mkdir -p backend/uploads
chmod 755 backend/uploads
```

### Error de Dependencias

```bash
# Limpiar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install

# O para todo el proyecto
npm run install-all
```

## 🚀 Preparar para Producción

### 1. Variables de Entorno de Producción

```bash
cd backend
cp .env.example .env.production

# Editar .env.production con valores de producción
NODE_ENV=production
DATABASE_URL="postgresql://user:pass@prod-host:5432/prod_db"
JWT_SECRET="jwt-super-seguro-aleatorio-para-produccion"
```

### 2. Build de Producción

```bash
# Build completo
npm run build

# O por separado
cd frontend && npm run build
cd ../backend && npm run build
```

### 3. Iniciar en Producción

```bash
npm start
```

## 📞 Soporte

Si encuentras problemas durante la instalación:

1. Verifica que cumples todos los prerrequisitos
2. Revisa los logs de error en la consola
3. Consulta la documentación de cada tecnología:
   - [Node.js](https://nodejs.org/docs/)
   - [PostgreSQL](https://www.postgresql.org/docs/)
   - [Prisma](https://www.prisma.io/docs/)
   - [React](https://react.dev/)
   - [Material-UI](https://mui.com/)

## ✅ Checklist de Instalación

- [ ] Node.js v18+ instalado
- [ ] PostgreSQL instalado y corriendo
- [ ] Dependencias instaladas (`npm run install-all`)
- [ ] Base de datos creada
- [ ] Variables de entorno configuradas
- [ ] Prisma configurado (`npx prisma db push`)
- [ ] Backend iniciado (http://localhost:3001/health)
- [ ] Frontend iniciado (http://localhost:5173)
- [ ] Aplicación funcionando correctamente

¡Listo! Tu plataforma de gestión de empleados está configurada y lista para usar. 🎉
