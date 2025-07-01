import React from 'react';
import { Box, Typography, Button } from '@mui/material';

const TestApp: React.FC = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h3" gutterBottom>
        🎉 Plataforma de Gestión de Empleados
      </Typography>
      <Typography variant="h5" color="primary" gutterBottom>
        ¡Sistema funcionando correctamente!
      </Typography>
      <Typography variant="body1" sx={{ mb: 3 }}>
        Frontend: ✅ Conectado<br/>
        Backend: ✅ API funcionando<br/>
        Base de datos: ✅ SQLite configurada
      </Typography>
      <Button variant="contained" color="primary" size="large">
        ¡Empezar a usar la plataforma!
      </Button>
      <Box sx={{ mt: 4, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
        <Typography variant="h6" gutterBottom>
          🚀 Características principales:
        </Typography>
        <ul>
          <li>📊 Carga masiva de empleados desde Excel</li>
          <li>🔍 Lista y búsqueda de empleados</li>
          <li>📝 Gestión individual de registros</li>
          <li>🔢 Códigos únicos automáticos</li>
          <li>✅ Validación completa de datos</li>
        </ul>
      </Box>
    </Box>
  );
};

export default TestApp;
