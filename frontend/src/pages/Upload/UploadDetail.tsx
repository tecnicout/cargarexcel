import React from 'react';
import { Box, Typography, Paper, Button } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';

const UploadDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          📄 Detalle de Carga #{id}
        </Typography>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/upload/history')}
        >
          Volver al Historial
        </Button>
      </Box>

      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body1" color="textSecondary" gutterBottom>
          Funcionalidad en desarrollo
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
          Aquí se mostrarán los detalles de la carga específica
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/upload')}
        >
          Nueva Carga
        </Button>
      </Paper>
    </Box>
  );
};

export default UploadDetail;
