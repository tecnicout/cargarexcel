@echo off
echo =====================================================
echo   INSTALADOR AUTOMATICO - PLATAFORMA EMPLEADOS
echo =====================================================
echo.

echo [1/5] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js no esta instalado
    echo Por favor instala Node.js v18 o superior desde https://nodejs.org
    pause
    exit /b 1
)
echo ✓ Node.js encontrado

echo.
echo [2/5] Instalando dependencias del proyecto principal...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion de dependencias principales
    pause
    exit /b 1
)

echo.
echo [3/5] Instalando dependencias del backend...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion de dependencias del backend
    pause
    exit /b 1
)

echo.
echo [4/5] Instalando dependencias del frontend...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion de dependencias del frontend
    pause
    exit /b 1
)

cd ..

echo.
echo [5/5] Configurando archivos de entorno...
if not exist "backend\.env" (
    copy "backend\.env.example" "backend\.env"
    echo ✓ Archivo .env creado en backend
    echo.
    echo IMPORTANTE: Edita backend\.env con tu configuracion de base de datos
) else (
    echo ✓ Archivo .env ya existe en backend
)

echo.
echo =====================================================
echo              INSTALACION COMPLETADA
echo =====================================================
echo.
echo Proximos pasos:
echo 1. Configura PostgreSQL y edita backend\.env
echo 2. Ejecuta: cd backend ^&^& npx prisma db push
echo 3. Inicia la aplicacion: npm run dev
echo.
echo Documentacion completa en: INSTALL.md
echo.
pause
