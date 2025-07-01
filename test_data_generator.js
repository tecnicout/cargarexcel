const XLSX = require('xlsx');

// Crear datos de prueba
const testData = [
  ['documento_identidad', 'nombre_completo', 'empresa', 'cargo_actual', 'fecha_ingreso', 'celular', 'correo'],
  ['12345678', 'Juan Pérez García', 'TechCorp S.A.', 'Desarrollador Senior', '2023-01-15', '555-0101', 'juan.perez@example.com'],
  ['23456789', 'María González López', 'TechCorp S.A.', 'Gerente de Proyectos', '2022-06-01', '555-0102', 'maria.gonzalez@example.com'],
  ['34567890', 'Carlos Rodríguez Martín', 'DataSoft Ltd.', 'Analista de Datos', '2023-03-10', '555-0103', 'carlos.rodriguez@example.com'],
  ['45678901', 'Ana Silva Santos', 'CloudTech Inc.', 'Arquitecta de Software', '2021-11-20', '555-0104', 'ana.silva@example.com'],
  ['56789012', 'Pedro Martínez Ruiz', 'TechCorp S.A.', 'DevOps Engineer', '2023-05-01', '555-0105', 'pedro.martinez@example.com'],
  ['67890123', 'Laura Fernández Díaz', 'InnovaSoft', 'UX Designer', '2022-09-15', '555-0106', 'laura.fernandez@example.com'],
  ['78901234', 'Miguel Torres Jiménez', 'DataSoft Ltd.', 'Data Scientist', '2023-02-01', '555-0107', 'miguel.torres@example.com'],
  ['89012345', 'Sofia Morales Castro', 'CloudTech Inc.', 'Product Manager', '2022-12-01', '555-0108', 'sofia.morales@example.com'],
  ['90123456', 'David López Herrera', 'TechCorp S.A.', 'QA Engineer', '2023-04-15', '555-0109', 'david.lopez@example.com'],
  ['01234567', 'Elena Vásquez Méndez', 'InnovaSoft', 'Frontend Developer', '2023-01-30', '555-0110', 'elena.vasquez@example.com']
];

// Crear libro de trabajo
const workbook = XLSX.utils.book_new();

// Crear hoja de trabajo
const worksheet = XLSX.utils.aoa_to_sheet(testData);

// Agregar la hoja al libro
XLSX.utils.book_append_sheet(workbook, worksheet, 'Empleados');

// Guardar el archivo
XLSX.writeFile(workbook, 'empleados_test.xlsx');

console.log('Archivo de prueba creado: empleados_test.xlsx');
console.log('Contenido:');
console.log('- 10 empleados de prueba');
console.log('- Columnas: documento_identidad, nombre_completo, empresa, cargo_actual, fecha_ingreso, celular, correo');
console.log('- Listo para probar la funcionalidad de carga de Excel');
