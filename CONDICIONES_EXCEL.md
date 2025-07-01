# 📋 Condiciones para Archivos Excel - Gestión de Empleados

## 🎯 Formato de Archivo

### Tipos de archivo soportados
- **Excel 2007+**: `.xlsx` (Recomendado)
- **Excel 97-2003**: `.xls`
- **Tamaño máximo**: 5 MB

## 📊 Estructura del Archivo

### Columnas Requeridas (OBLIGATORIAS)
El archivo Excel debe contener **exactamente** estas columnas con los siguientes nombres:

| Nombre de Columna | Descripción | Ejemplo |
|-------------------|-------------|---------|
| `documento_identidad` | Número de identificación del empleado | `12345678` |
| `nombre_completo` | Nombre completo del empleado | `Juan Pérez García` |
| `empresa` | Nombre de la empresa | `TechCorp S.A.S` |
| `cargo_actual` | Cargo o posición actual | `Desarrollador Senior` |
| `fecha_ingreso` | Fecha de ingreso | `2023-01-15` |
| `celular` | Número de teléfono | `3001234567` |
| `correo` | Correo electrónico | `juan.perez@techcorp.com` |

### Nombres Alternativos Aceptados
El sistema es flexible y acepta variaciones en los nombres de las columnas:

#### Para `documento_identidad`:
- `numero_documento`
- `cedula`
- `documento`

#### Para `nombre_completo`:
- `nombre`
- `empleado`

#### Para `empresa`:
- `compania`
- `organizacion`

#### Para `cargo_actual`:
- `cargo`
- `posicion`
- `puesto`

#### Para `fecha_ingreso`:
- `fecha_inicio`
- `ingreso`

#### Para `celular`:
- `telefono`
- `movil`

#### Para `correo`:
- `email`
- `correo_electronico`

## ✅ Reglas de Validación

### 📋 Documento de Identidad
- **Longitud**: Entre 6 y 20 caracteres
- **Caracteres permitidos**: Números, letras y guiones (-)
- **Ejemplo válido**: `12345678`, `CC-12345678`, `A1234567`

### 👤 Nombre Completo
- **Longitud**: Entre 2 y 100 caracteres
- **Caracteres permitidos**: Letras (incluye acentos), espacios
- **Ejemplo válido**: `María José García López`

### 🏢 Empresa
- **Longitud**: Entre 2 y 100 caracteres
- **Caracteres permitidos**: Cualquier carácter
- **Ejemplo válido**: `TechCorp S.A.S`

### 💼 Cargo Actual
- **Longitud**: Entre 2 y 100 caracteres
- **Caracteres permitidos**: Cualquier carácter
- **Ejemplo válido**: `Desarrollador Senior`

### 📅 Fecha de Ingreso
- **Formatos aceptados**:
  - `YYYY-MM-DD` (Recomendado): `2023-01-15`
  - `DD/MM/YYYY`: `15/01/2023`
  - `DD-MM-YYYY`: `15-01-2023`
- **Fechas de Excel**: Se procesan automáticamente

### 📱 Número de Teléfono
- **Longitud**: Entre 7 y 20 caracteres
- **Caracteres permitidos**: Números, espacios, paréntesis (), guiones (-), signo más (+)
- **Ejemplos válidos**: 
  - `3001234567`
  - `+57 300 123 4567`
  - `(57) 300-123-4567`

### 📧 Correo Electrónico
- **Formato**: Debe ser un email válido
- **Longitud máxima**: 100 caracteres
- **Se convierte automáticamente**: A minúsculas
- **Ejemplo válido**: `juan.perez@empresa.com`

## 📋 Estructura del Archivo

### Requisitos de Estructura
1. **Primera fila**: Debe contener los encabezados de las columnas
2. **Filas de datos**: A partir de la segunda fila
3. **Mínimo**: Al menos 1 fila de datos (además de los encabezados)
4. **Hoja de trabajo**: Se procesará la primera hoja del archivo

### Ejemplo de Estructura
```
| documento_identidad | nombre_completo     | empresa        | cargo_actual        | fecha_ingreso | celular     | correo                    |
|-------------------- |-------------------- |--------------- |-------------------- |-------------- |------------ |-------------------------- |
| 12345678           | Juan Pérez García   | TechCorp S.A.S | Desarrollador Senior| 2023-01-15   | 3001234567  | juan.perez@techcorp.com   |
| 87654321           | María López Rodríguez| InnovateSA    | Analista de Sistemas| 2022-11-20   | 3007654321  | maria.lopez@innovatesa.com|
```

## 🚫 Errores Comunes

### Errores de Archivo
- ❌ **Archivo vacío**: Sin datos después de los encabezados
- ❌ **Sin encabezados**: El archivo no tiene primera fila con nombres de columnas
- ❌ **Formato incorrecto**: Archivo que no es .xlsx o .xls
- ❌ **Demasiado grande**: Archivo mayor a 5MB

### Errores de Columnas
- ❌ **Columnas faltantes**: No se encuentran todas las columnas requeridas
- ❌ **Nombres incorrectos**: Nombres de columnas que no coinciden con los aceptados

### Errores de Datos
- ❌ **Campos vacíos**: Celdas vacías en campos obligatorios
- ❌ **Formato de fecha inválido**: Fechas en formato no reconocido
- ❌ **Email inválido**: Correos que no tienen formato válido
- ❌ **Documento duplicado**: Números de documento repetidos
- ❌ **Caracteres inválidos**: Caracteres no permitidos en campos específicos

## 📥 Plantilla de Excel

### Descargar Plantilla
La plataforma proporciona una plantilla Excel con:
- ✅ Columnas con nombres correctos
- ✅ Ejemplos de datos válidos
- ✅ Formato adecuado

### Ejemplos de Datos Válidos
```
documento_identidad: 12345678
nombre_completo: Juan Pérez García
empresa: TechCorp S.A.S
cargo_actual: Desarrollador Senior
fecha_ingreso: 2023-01-15
celular: 3001234567
correo: juan.perez@techcorp.com
```

## 🔍 Proceso de Validación

### Validación en Tiempo Real
1. **Verificación de archivo**: Formato y tamaño
2. **Análisis de estructura**: Encabezados y filas
3. **Validación de datos**: Cada campo según sus reglas
4. **Reporte de errores**: Listado detallado de problemas encontrados

### Manejo de Errores
- **Errores por fila**: Se especifica qué fila tiene problemas
- **Errores por campo**: Se indica qué campo es inválido
- **Procesamiento parcial**: Se procesan filas válidas, se reportan las inválidas
- **Vista previa**: Se muestra cómo se interpretarán los datos

## 💡 Consejos para un Procesamiento Exitoso

### Preparación del Archivo
1. **Usa la plantilla**: Descarga y usa la plantilla proporcionada
2. **Revisa los datos**: Verifica que todos los campos estén completos
3. **Formato consistente**: Mantén formato consistente en fechas y teléfonos
4. **Sin filas vacías**: Elimina filas completamente vacías
5. **Caracteres especiales**: Evita caracteres especiales innecesarios

### Validación Previa
1. **Prueba con pocos registros**: Haz una prueba con 2-3 empleados primero
2. **Revisa la vista previa**: Utiliza la funcionalidad de vista previa
3. **Corrige errores gradualmente**: Sube, revisa errores, corrige y vuelve a subir

### Mejores Prácticas
1. **Documentos únicos**: Asegúrate de que no haya documentos duplicados
2. **Emails únicos**: Verifica que no haya emails repetidos
3. **Fechas realistas**: Usa fechas de ingreso lógicas
4. **Información completa**: Proporciona toda la información requerida

---

**📞 Soporte**: Si tienes problemas con la carga de archivos, revisa este documento y utiliza la funcionalidad de vista previa para identificar errores específicos.
