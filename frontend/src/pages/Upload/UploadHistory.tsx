import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  CircularProgress,
  Button,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Stack,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Search,
  FilterList,
  TrendingUp,
  Assignment,
  CheckCircle,
  Error,
  Schedule,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const UploadHistory: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Datos simulados más realistas y variados
  const mockUploads = [
    {
      id: 1,
      fileName: 'empleados_enero_2024.xlsx',
      uploadDate: '2024-01-15T10:30:00Z',
      status: 'completed',
      totalRecords: 1250,
      successfulRecords: 1245,
      failedRecords: 5,
      fileSize: '2.4 MB',
      uploadedBy: 'Maria Rodriguez',
      processingTime: '00:02:45',
      department: 'Recursos Humanos',
    },
    {
      id: 2,
      fileName: 'nuevos_empleados_diciembre.xlsx',
      uploadDate: '2023-12-28T14:20:00Z',
      status: 'completed',
      totalRecords: 89,
      successfulRecords: 87,
      failedRecords: 2,
      fileSize: '456 KB',
      uploadedBy: 'Carlos Mendez',
      processingTime: '00:00:32',
      department: 'Operaciones',
    },
    {
      id: 3,
      fileName: 'actualizacion_masiva_sueldos.xlsx',
      uploadDate: '2023-12-15T09:15:00Z',
      status: 'failed',
      totalRecords: 2500,
      successfulRecords: 0,
      failedRecords: 2500,
      fileSize: '5.1 MB',
      uploadedBy: 'Ana Silva',
      processingTime: '00:00:15',
      department: 'Finanzas',
      errorReason: 'Formato de archivo incompatible',
    },
    {
      id: 4,
      fileName: 'empleados_contratistas_nov.xlsx',
      uploadDate: '2023-11-30T16:45:00Z',
      status: 'processing',
      totalRecords: 345,
      successfulRecords: 234,
      failedRecords: 0,
      fileSize: '1.2 MB',
      uploadedBy: 'Luis Torres',
      processingTime: '00:01:20',
      department: 'Proyectos',
    },
    {
      id: 5,
      fileName: 'empleados_temporales_oct.xlsx',
      uploadDate: '2023-10-25T11:30:00Z',
      status: 'completed',
      totalRecords: 567,
      successfulRecords: 550,
      failedRecords: 17,
      fileSize: '1.8 MB',
      uploadedBy: 'Sofia Chen',
      processingTime: '00:01:45',
      department: 'Operaciones',
    },
  ];

  const filteredUploads = mockUploads.filter(upload => {
    const matchesSearch = upload.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         upload.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         upload.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || upload.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: mockUploads.length,
    completed: mockUploads.filter(u => u.status === 'completed').length,
    failed: mockUploads.filter(u => u.status === 'failed').length,
    processing: mockUploads.filter(u => u.status === 'processing').length,
    totalRecords: mockUploads.reduce((acc, u) => acc + u.totalRecords, 0),
    successRate: Math.round((mockUploads.filter(u => u.status === 'completed').length / mockUploads.length) * 100),
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'failed': return 'error';
      case 'processing': return 'warning';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle />;
      case 'failed': return <Error />;
      case 'processing': return <Schedule />;
      default: return null;
    }
  };

  const handleViewDetails = (id: number) => {
    navigate(`/upload/batches/${id}`);
  };

  const handleRefresh = () => {
    setLoading(true);
    // Simular carga
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };
  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          📋 Historial de Cargas
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? 'Actualizando...' : 'Actualizar'}
        </Button>
      </Box>

      {/* Estadísticas Generales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'rgba(33, 150, 243, 0.1)' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Assignment sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                {stats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Cargas
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'rgba(76, 175, 80, 0.1)' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                {stats.completed}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Completadas
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'rgba(255, 152, 0, 0.1)' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrendingUp sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                {stats.successRate}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tasa de Éxito
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'rgba(156, 39, 176, 0.1)' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Assignment sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'secondary.main' }}>
                {stats.totalRecords.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Registros
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filtros y Búsqueda */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por archivo, usuario o departamento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Estado</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Estado"
                startAdornment={<FilterList sx={{ mr: 1, color: 'action.active' }} />}
              >
                <MenuItem value="all">Todos los estados</MenuItem>
                <MenuItem value="completed">Completado</MenuItem>
                <MenuItem value="failed">Fallido</MenuItem>
                <MenuItem value="processing">Procesando</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography variant="body2" color="text.secondary">
              {filteredUploads.length} de {stats.total} cargas
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabla de Historial */}
      <Paper>
        {loading ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography>Cargando historial...</Typography>
          </Box>
        ) : filteredUploads.length > 0 ? (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}>
                  <TableCell sx={{ fontWeight: 'bold' }}>Archivo</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Estado</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', display: { xs: 'none', md: 'table-cell' } }}>
                    Fecha de Carga
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', display: { xs: 'none', lg: 'table-cell' } }}>
                    Usuario
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Registros</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', display: { xs: 'none', md: 'table-cell' } }}>
                    Progreso
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUploads.map((upload) => (
                  <TableRow 
                    key={upload.id}
                    sx={{ 
                      '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                      cursor: 'pointer'
                    }}
                    onClick={() => handleViewDetails(upload.id)}
                  >
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                          {upload.fileName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {upload.fileSize} • {upload.department}
                        </Typography>
                        {/* Info adicional para móviles */}
                        <Box sx={{ display: { xs: 'block', md: 'none' }, mt: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(upload.uploadDate).toLocaleDateString()} por {upload.uploadedBy}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>                      <Chip
                        size="small"
                        icon={getStatusIcon(upload.status) || undefined}
                        label={
                          upload.status === 'completed' ? 'Completado' :
                          upload.status === 'failed' ? 'Fallido' :
                          upload.status === 'processing' ? 'Procesando' : upload.status
                        }
                        color={getStatusColor(upload.status) as any}
                        sx={{ fontWeight: 'medium' }}
                      />
                      {upload.status === 'failed' && upload.errorReason && (
                        <Tooltip title={upload.errorReason}>
                          <Typography variant="caption" color="error.main" sx={{ display: 'block', mt: 0.5 }}>
                            Ver detalles
                          </Typography>
                        </Tooltip>
                      )}
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                      <Typography variant="body2">
                        {new Date(upload.uploadDate).toLocaleDateString()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(upload.uploadDate).toLocaleTimeString()}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' } }}>
                      <Typography variant="body2">{upload.uploadedBy}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {upload.department}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                          {upload.successfulRecords.toLocaleString()} / {upload.totalRecords.toLocaleString()}
                        </Typography>
                        {upload.failedRecords > 0 && (
                          <Typography variant="caption" color="error.main">
                            {upload.failedRecords} errores
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                      <Box sx={{ width: 100 }}>
                        <LinearProgress
                          variant="determinate"
                          value={upload.status === 'processing' 
                            ? (upload.successfulRecords / upload.totalRecords) * 100
                            : upload.status === 'completed' ? 100 : 0
                          }
                          color={upload.status === 'failed' ? 'error' : 'primary'}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                          {upload.status === 'processing' 
                            ? `${Math.round((upload.successfulRecords / upload.totalRecords) * 100)}%`
                            : upload.status === 'completed' ? '100%' : '0%'
                          }
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <Tooltip title="Ver detalles">
                          <IconButton 
                            size="small" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewDetails(upload.id);
                            }}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        {upload.status === 'completed' && (
                          <Tooltip title="Descargar reporte">
                            <IconButton size="small">
                              <DownloadIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Assignment sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No se encontraron cargas
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchTerm || statusFilter !== 'all' 
                ? 'Intenta ajustar los filtros de búsqueda'
                : 'Aún no has realizado ninguna carga de archivos Excel.'
              }
            </Typography>
            {(searchTerm || statusFilter !== 'all') && (
              <Button 
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
                sx={{ mt: 2 }}
              >
                Limpiar filtros
              </Button>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default UploadHistory;
