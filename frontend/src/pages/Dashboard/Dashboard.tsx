import React from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Grid, 
  Button,
  Paper
} from '@mui/material';
import { 
  People as PeopleIcon,
  Upload as UploadIcon,
  Assessment as AssessmentIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { uploadService } from '../../services/uploadService';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const handleDownloadTemplate = async () => {
    try {
      await uploadService.downloadTemplate();
    } catch (error) {
      console.error('Error al descargar plantilla:', error);
      alert('Error al descargar la plantilla. Inténtalo de nuevo.');
    }
  };
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        📊 Dashboard - Gestión de Empleados
      </Typography>
      
      <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
        Bienvenido a la plataforma profesional de gestión de empleados con carga masiva de Excel
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PeopleIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Empleados</Typography>
              </Box>
              <Typography variant="body2" sx={{ mb: 2 }}>
                Gestiona los registros de empleados individualmente
              </Typography>              <Button 
                variant="contained" 
                fullWidth
                onClick={() => navigate('/employees')}
              >
                Ver Empleados
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <UploadIcon sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="h6">Cargar Excel</Typography>
              </Box>
              <Typography variant="body2" sx={{ mb: 2 }}>
                Importa empleados masivamente desde archivos Excel
              </Typography>              <Button 
                variant="contained" 
                color="success" 
                fullWidth
                onClick={() => navigate('/upload')}
              >
                Cargar Archivo
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssessmentIcon sx={{ mr: 1, color: 'info.main' }} />
                <Typography variant="h6">Reportes</Typography>
              </Box>
              <Typography variant="body2" sx={{ mb: 2 }}>
                Visualiza estadísticas y reportes del sistema
              </Typography>              <Button 
                variant="contained" 
                color="info" 
                fullWidth
                onClick={() => navigate('/upload/history')}
              >
                Ver Reportes
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>      <Paper sx={{ p: 3, mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            🚀 Instrucciones de Uso
          </Typography>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownloadTemplate}
            size="small"
          >
            Descargar Plantilla Excel
          </Button>
        </Box>
        <Typography variant="body2" sx={{ mb: 2 }}>
          <strong>1. Carga Individual:</strong> Agrega empleados uno por uno usando el formulario de empleados.
        </Typography>
        <Typography variant="body2" sx={{ mb: 2 }}>
          <strong>2. Carga Masiva:</strong> Descarga la plantilla Excel, complétala con los datos y súbela al sistema.
        </Typography>
        <Typography variant="body2">
          <strong>3. Gestión:</strong> Visualiza, edita y gestiona todos los registros desde la lista de empleados.
        </Typography>
      </Paper>
    </Box>
  );
};

export default Dashboard;
