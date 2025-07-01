import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { employeeService } from '../../services/employeeService';
import { Employee } from '../../types';

const EmployeeDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadEmployee(parseInt(id));
    }
  }, [id]);

  const loadEmployee = async (employeeId: number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await employeeService.getEmployeeById(employeeId);
      if (response.success && response.data) {
        setEmployee(response.data);
      } else {
        setError(response.message || 'Empleado no encontrado');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!employee || !window.confirm('¿Está seguro de que desea eliminar este empleado?')) {
      return;
    }

    try {
      const response = await employeeService.deleteEmployee(employee.id);
      if (response.success) {
        navigate('/employees');
      } else {
        setError(response.message || 'Error al eliminar empleado');
      }
    } catch (err) {
      setError('Error de conexión');
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'No especificado';
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/employees')}
        >
          Volver a la lista
        </Button>
      </Box>
    );
  }

  if (!employee) {
    return (
      <Box>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Empleado no encontrado
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/employees')}
        >
          Volver a la lista
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          👤 Detalles del Empleado
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/employees')}
          >
            Volver
          </Button>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/employees/${employee.id}/edit`)}
          >
            Editar
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDelete}
          >
            Eliminar
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Información del Empleado
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Código Único
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  <Chip 
                    label={employee.uniqueCode || employee.employeeCode} 
                    color="primary" 
                    variant="outlined" 
                  />
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Nombre Completo
                </Typography>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  {employee.fullName || `${employee.firstName || ''} ${employee.lastName || ''}`.trim()}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Email
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {employee.email}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Empresa
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {employee.company}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Cargo
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {employee.currentPosition || employee.position}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Estado
                </Typography>
                <Chip
                  label={employee.status || (employee.isActive ? 'Activo' : 'Inactivo')}
                  color={employee.isActive ? 'success' : 'error'}
                  size="small"
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmployeeDetail;
