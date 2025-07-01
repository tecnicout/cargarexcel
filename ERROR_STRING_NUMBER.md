# 🔢 Error: "Expected string, received number" - Explicación y Solución

## ❓ **¿Qué Significa Este Error?**

### **Error Específico:**
```
Fila 2, Campo "documentNumber": Expected string, received number. Valor recibido: "number"
```

### **Traducción:**
- **Expected string**: El sistema esperaba recibir **texto** (cadena de caracteres)
- **received number**: Pero recibió un **número** (tipo numérico)
- **Campo afectado**: `documentNumber` (número de documento/cédula)

## 🧐 **¿Por Qué Ocurre?**

### **Problema en Excel/CSV:**
Cuando Excel o las aplicaciones de CSV procesan datos, pueden **interpretar automáticamente** los números como tipos numéricos en lugar de texto:

**Ejemplo:**
- **Tienes**: `12345678` (como texto)
- **Excel interpreta**: `12345678` (como número)
- **El sistema recibe**: Un número en lugar de texto

### **Campos Afectados Comúnmente:**
- **`documento_identidad`**: Cédulas, IDs, pasaportes
- **`celular`**: Números de teléfono
- **Códigos**: Cualquier código que parezca número

## ✅ **Solución Implementada**

### **1. Conversión Automática en el Backend:**
Ahora el sistema **convierte automáticamente** números a texto para campos que deben ser texto:

```typescript
// Antes: Error si recibía número
documentNumber: "12345678" // ✅ Texto

// Ahora: Convierte automáticamente
documentNumber: 12345678   // ✅ Se convierte a "12345678"
```

### **2. Campos que se Convierten Automáticamente:**
- ✅ **documento_identidad** → Siempre será texto
- ✅ **nombre_completo** → Siempre será texto  
- ✅ **empresa** → Siempre será texto
- ✅ **cargo_actual** → Siempre será texto
- ✅ **celular** → Se procesa como texto
- ✅ **correo** → Se procesa como texto

### **3. Mensaje de Error Mejorado:**
**Antes:**
```
Expected string, received number. Valor recibido: "number"
```

**Ahora:**
```
Se esperaba texto, pero se recibió un número: "12345678". Asegúrate de que el campo esté formateado como texto en Excel.
```

## 🔧 **Cómo Prevenir el Error en Excel**

### **Método 1: Formatear Columnas como Texto**
1. **Selecciona** la columna del documento de identidad
2. **Clic derecho** → "Formatear celdas"
3. **Categoría**: "Texto"
4. **Aplica** y guarda

### **Método 2: Usar Apostrofe (Comilla Simple)**
```
'12345678  → Excel lo tratará como texto
'3001234567 → Número de teléfono como texto
```

### **Método 3: Usar la Plantilla Oficial**
- **Descarga** la plantilla desde la plataforma
- **No modifiques** el formato de las columnas
- **Solo cambia** los datos, mantén el formato

## 🧪 **Archivo de Prueba**

### **`test_numeros_como_texto.csv`**
Este archivo tiene números de documento que **deberían funcionar** ahora con la corrección:

```csv
documento_identidad,nombre_completo,empresa,cargo_actual,fecha_ingreso,celular,correo
12345678,Juan Pérez García,TechCorp S.A.S,Desarrollador Senior,2023-01-15,3001234567,juan.perez@techcorp.com
87654321,María López Rodríguez,InnovateSA,Analista de Sistemas,2022-11-20,3007654321,maria.lopez@innovatesa.com
45678912,Carlos González Martínez,DataFlow Corp,Gerente de Proyectos,2021-06-10,3005678912,carlos.gonzalez@dataflow.com
```

## 📊 **Resultados Esperados Ahora**

### **Antes de la Corrección:**
```
❌ Fila 2, Campo "documentNumber": Expected string, received number
❌ Fila 3, Campo "documentNumber": Expected string, received number
❌ Fila 4, Campo "documentNumber": Expected string, received number
```

### **Después de la Corrección:**
```
✅ Archivo válido y listo para procesar
📊 Total filas: 3
📊 Válidas: 3
📊 Con errores: 0
```

## 🚀 **Cómo Probar la Corrección**

### **Pasos:**
1. **Reinicia** el servidor backend (ya aplicado automáticamente)
2. **Ve a**: http://localhost:5173
3. **Sube**: `test_numeros_como_texto.csv`
4. **Verifica**: Que ya no aparezca el error de "Expected string, received number"

### **Si Aún Aparece el Error:**
1. **Verifica** que el servidor backend se haya reiniciado
2. **Recarga** la página del frontend (F5)
3. **Usa** la plantilla oficial descargada desde la plataforma

## 💡 **Consejos Adicionales**

### **Para Excel:**
- **Siempre** descarga la plantilla oficial
- **No cambies** el formato de las columnas
- **Si modificas manualmente**, formatea como texto las columnas de IDs

### **Para CSV:**
- **Usa comillas** alrededor de números que deben ser texto: `"12345678"`
- **Abre con un editor de texto** para verificar el formato antes de subir

### **Para Números de Teléfono:**
- **Incluye el prefijo** del país: `+57 3001234567`
- **Usa guiones o espacios** para forzar formato texto: `300-123-4567`

---

**🎯 La corrección ya está aplicada. El sistema ahora convierte automáticamente números a texto cuando es necesario, eliminando este error común.**
