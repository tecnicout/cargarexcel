# 📥 Guía de Uso de la Plantilla Excel

## 🚀 Paso a Paso para Cargar Empleados

### 1. 📋 Obtener la Plantilla

#### **Opción A: Desde la Plataforma**
1. Ve al **Dashboard** o a la página de **Carga de Excel**
2. Haz clic en el botón **"📥 Descargar Plantilla Excel"**
3. Se descargará automáticamente el archivo `plantilla_empleados.xlsx`

#### **Opción B: Archivo CSV (Alternativo)**
Si no tienes Excel, puedes usar el archivo `plantilla_empleados.csv` incluido en este proyecto.

### 2. ✏️ Completar la Plantilla

#### **Columnas Obligatorias:**
| Columna | Descripción | Ejemplo |
|---------|-------------|---------|
| `documento_identidad` | Cédula o ID único | `12345678` |
| `nombre_completo` | Nombre y apellidos | `Juan Pérez García` |
| `empresa` | Nombre de la empresa | `TechCorp S.A.S` |
| `cargo_actual` | Puesto de trabajo | `Desarrollador Senior` |
| `fecha_ingreso` | Fecha de inicio | `2023-01-15` |
| `celular` | Número de teléfono | `3001234567` |
| `correo` | Email corporativo | `juan.perez@empresa.com` |

#### **Datos de Ejemplo Incluidos:**
La plantilla viene con 2 empleados de ejemplo que puedes:
- **Mantener**: Para hacer pruebas
- **Eliminar**: Y agregar tus propios datos
- **Modificar**: Cambiar por datos reales

### 3. 📝 Reglas Importantes

#### **Formato de Fechas:**
- ✅ `2023-01-15` (Año-Mes-Día)
- ✅ `15/01/2023` (Día/Mes/Año)
- ✅ `15-01-2023` (Día-Mes-Año)

#### **Números de Teléfono:**
- ✅ `3001234567`
- ✅ `+57 300 123 4567`
- ✅ `(57) 300-123-4567`

#### **Emails:**
- ✅ Formato válido: `usuario@empresa.com`
- ✅ Se convierten automáticamente a minúsculas

#### **Documentos de Identidad:**
- ✅ Solo números, letras y guiones
- ✅ Entre 6 y 20 caracteres
- ✅ Únicos (sin duplicados)

### 4. 📤 Subir el Archivo

#### **Paso a Paso:**
1. **Guardar**: Guarda tu archivo Excel con los cambios
2. **Navegar**: Ve a la página "Carga de Excel" en la plataforma
3. **Arrastrar**: Arrastra el archivo a la zona de carga o haz clic para seleccionar
4. **Vista Previa**: Revisa la vista previa automática que aparece
5. **Validar**: Verifica que no haya errores en la validación
6. **Cargar**: Haz clic en "Procesar y Guardar" si todo está correcto

### 5. ✅ Validación Automática

#### **El sistema validará:**
- ✅ **Formato del archivo**: .xlsx o .xls
- ✅ **Columnas requeridas**: Todas las columnas obligatorias
- ✅ **Datos válidos**: Formato correcto en cada campo
- ✅ **Duplicados**: Documentos únicos
- ✅ **Emails únicos**: Sin correos repetidos

#### **Si hay errores:**
- 🔍 **Se muestran por fila**: Sabrás exactamente qué corregir
- 📋 **Se procesan filas válidas**: Las filas sin errores se guardan
- 🔄 **Puedes corregir y reintentar**: Arregla los errores y vuelve a subir

### 6. 📊 Ejemplo Completo

```
documento_identidad | nombre_completo        | empresa          | cargo_actual          | fecha_ingreso | celular     | correo
12345678           | Juan Pérez García      | TechCorp S.A.S   | Desarrollador Senior  | 2023-01-15   | 3001234567  | juan.perez@techcorp.com
87654321           | María López Rodríguez  | InnovateSA       | Analista de Sistemas  | 2022-11-20   | 3007654321  | maria.lopez@innovatesa.com
```

### 7. 🚨 Errores Comunes y Soluciones

#### **"Faltan columnas requeridas"**
- ✅ **Solución**: Verifica que el archivo tenga exactamente los nombres de columnas requeridos
- ✅ **Tip**: Usa la plantilla descargada sin modificar los encabezados

#### **"Formato de fecha inválido"**
- ✅ **Solución**: Usa formato `YYYY-MM-DD` como `2023-01-15`
- ✅ **Tip**: En Excel, formatea la columna como "Fecha"

#### **"Email inválido"**
- ✅ **Solución**: Verifica que el email tenga formato `usuario@dominio.com`
- ✅ **Tip**: No uses espacios ni caracteres especiales

#### **"Documento duplicado"**
- ✅ **Solución**: Cada empleado debe tener un número de documento único
- ✅ **Tip**: Revisa que no haya filas repetidas

### 8. 💡 Consejos Pro

#### **Para grandes volúmenes:**
1. **Prueba primero**: Sube 2-3 empleados para probar
2. **Divide el archivo**: Si tienes muchos empleados, divide en archivos más pequeños
3. **Revisa la vista previa**: Siempre revisa antes de procesar

#### **Para mejores resultados:**
1. **Usa la plantilla**: No crees el archivo desde cero
2. **Datos limpios**: Elimina espacios extra y caracteres raros
3. **Verifica emails**: Asegúrate de que los emails sean válidos y únicos
4. **Fechas consistentes**: Usa el mismo formato en todas las fechas

### 9. 📞 Soporte

Si encuentras problemas:
1. **Revisa** este documento
2. **Verifica** las condiciones en `CONDICIONES_EXCEL.md`
3. **Usa la vista previa** para identificar errores específicos
4. **Prueba con pocos registros** primero

---

**¡Listo!** 🎉 Ahora puedes cargar empleados masivamente de forma eficiente y sin errores.
