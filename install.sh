#!/bin/bash

echo "====================================================="
echo "  INSTALADOR AUTOMATICO - PLATAFORMA EMPLEADOS"
echo "====================================================="
echo

echo "[1/5] Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js no está instalado"
    echo "Por favor instala Node.js v18 o superior desde https://nodejs.org"
    exit 1
fi
echo "✓ Node.js encontrado: $(node --version)"

echo
echo "[2/5] Instalando dependencias del proyecto principal..."
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Falló la instalación de dependencias principales"
    exit 1
fi

echo
echo "[3/5] Instalando dependencias del backend..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Falló la instalación de dependencias del backend"
    exit 1
fi

echo
echo "[4/5] Instalando dependencias del frontend..."
cd ../frontend
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Falló la instalación de dependencias del frontend"
    exit 1
fi

cd ..

echo
echo "[5/5] Configurando archivos de entorno..."
if [ ! -f "backend/.env" ]; then
    cp "backend/.env.example" "backend/.env"
    echo "✓ Archivo .env creado en backend"
    echo
    echo "IMPORTANTE: Edita backend/.env con tu configuración de base de datos"
else
    echo "✓ Archivo .env ya existe en backend"
fi

echo
echo "====================================================="
echo "              INSTALACIÓN COMPLETADA"
echo "====================================================="
echo
echo "Próximos pasos:"
echo "1. Configura PostgreSQL y edita backend/.env"
echo "2. Ejecuta: cd backend && npx prisma db push"
echo "3. Inicia la aplicación: npm run dev"
echo
echo "Documentación completa en: INSTALL.md"
echo
