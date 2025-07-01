import React, { useState, useEffect } from 'react';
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
  TablePagination,
  Chip,
  IconButton,
  Button,
  Alert,
  CircularProgress,
  TextField,
  InputAdornment,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import {
  Visibility,
  Edit,
  Delete,
  Search,
  Add,
  Download,
  FilterList,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { employeeService } from '../../services/employeeService';
import { Employee } from '../../types';

const EmployeeList: React.FC = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<number | null>(null);

  useEffect(() => {
    loadEmployees();
  }, [page, rowsPerPage]);

  useEffect(() => {
    // Búsqueda con debounce
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      if (searchTerm !== '') {
        searchEmployees();
      } else {
        loadEmployees();
      }
    }, 500);

    setSearchTimeout(timeout);

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [searchTerm]);
  const loadEmployees = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await employeeService.getEmployees(page + 1, rowsPerPage);
      
      console.log('Response from API:', response); // Debug
      
      if (response.success && response.data) {
        console.log('Employees loaded:', response.data); // Debug
        setEmployees(response.data);
        setTotalCount(response.pagination?.total || 0);
      } else {
        setError(response.message || 'Error al cargar empleados');
      }
    } catch (err) {
      console.error('Error loading employees:', err); // Debug
      setError('Error de conexión al cargar empleados');
    } finally {
      setLoading(false);
    }
  };

  const searchEmployees = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await employeeService.searchEmployees(searchTerm, page + 1, rowsPerPage);
      
      if (response.success && response.data) {
        setEmployees(response.data);
        setTotalCount(response.pagination?.total || 0);
      } else {
        setError(response.message || 'Error en la búsqueda');
      }
    } catch (err) {
      setError('Error de conexión en la búsqueda');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleViewEmployee = (id: number) => {
    navigate(`/employees/${id}`);
  };

  const handleEditEmployee = (id: number) => {
    navigate(`/employees/${id}/edit`);
  };

  const handleDeleteEmployee = async (id: number) => {
    if (window.confirm('¿Está seguro de que desea eliminar este empleado?')) {
      try {
        const response = await employeeService.deleteEmployee(id);
        if (response.success) {
          loadEmployees(); // Recargar la lista
        } else {
          setError(response.message || 'Error al eliminar empleado');
        }
      } catch (err) {
        setError('Error de conexión al eliminar empleado');
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  const formatSalary = (salary: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
    }).format(salary);
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'activo':
        return 'success';
      case 'inactive':
      case 'inactivo':
        return 'error';
      case 'pending':
      case 'pendiente':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        {/* Header */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4" component="h1">
              👥 Lista de Empleados
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate('/employees/new')}
            >
              Nuevo Empleado
            </Button>
          </Box>
        </Grid>

        {/* Stats Cards */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Empleados
              </Typography>
              <Typography variant="h4">
                {totalCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Empleados Activos
              </Typography>
              <Typography variant="h4" color="success.main">
                {employees.filter(emp => 
                  emp.isActive === true || 
                  emp.status?.toLowerCase() === 'active' || 
                  emp.status?.toLowerCase() === 'activo' ||
                  (!emp.isActive && !emp.status) // Si no hay info, asumir activo
                ).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Empleados Inactivos
              </Typography>
              <Typography variant="h4" color="error.main">
                {employees.filter(emp => 
                  emp.isActive === false || 
                  emp.status?.toLowerCase() === 'inactive' || 
                  emp.status?.toLowerCase() === 'inactivo'
                ).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Search and Filters */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>                <TextField
                  fullWidth
                  placeholder="Buscar por nombre, email, documento, empresa..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                  sx={{ mr: 1 }}
                >
                  Exportar
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<FilterList />}
                >
                  Filtros
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Content */}
        <Grid item xs={12}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Paper>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Código Único</TableCell>
                      <TableCell>Nombre Completo</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Posición</TableCell>
                      <TableCell>Departamento</TableCell>
                      <TableCell>Salario</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell>Fecha Ingreso</TableCell>
                      <TableCell align="center">Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employees.length > 0 ? (
                      employees.map((employee) => (                        <TableRow key={employee.id} hover>
                          <TableCell>
                            <Typography variant="body2" color="primary" fontWeight="bold">
                              {employee.employeeCode || employee.uniqueCode || employee.id}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="medium">
                              {console.log('Employee full name debug:', employee.fullName, employee.firstName, employee.lastName) || 
                               employee.fullName || 
                               `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 
                               'No especificado'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {employee.email || 'No especificado'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {employee.currentPosition || employee.position || 'No especificado'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {employee.department || employee.company || 'No especificado'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {employee.salary ? formatSalary(employee.salary) : 'No especificado'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={
                                employee.isActive !== undefined 
                                  ? (employee.isActive ? 'Activo' : 'Inactivo')
                                  : (employee.status || 'Activo')
                              }
                              color={
                                employee.isActive !== undefined 
                                  ? (employee.isActive ? 'success' : 'error')
                                  : getStatusColor(employee.status || 'active') as any
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {employee.startDate || employee.hireDate ? 
                                formatDate(employee.startDate || employee.hireDate) : 
                                'No especificado'
                              }
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              onClick={() => handleViewEmployee(employee.id)}
                              color="primary"
                              title="Ver detalles"
                            >
                              <Visibility />
                            </IconButton>
                            <IconButton
                              onClick={() => handleEditEmployee(employee.id)}
                              color="warning"
                              title="Editar"
                            >
                              <Edit />
                            </IconButton>
                            <IconButton
                              onClick={() => handleDeleteEmployee(employee.id)}
                              color="error"
                              title="Eliminar"
                            >
                              <Delete />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={9} align="center">
                          <Typography variant="body1" color="textSecondary" sx={{ py: 4 }}>
                            {searchTerm ? 'No se encontraron empleados que coincidan con la búsqueda' : 'No hay empleados registrados'}
                          </Typography>
                          {!searchTerm && (
                            <Button
                              variant="contained"
                              startIcon={<Add />}
                              onClick={() => navigate('/employees/new')}
                              sx={{ mt: 2 }}
                            >
                              Agregar Primer Empleado
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={totalCount}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25, 50]}
                labelRowsPerPage="Filas por página:"
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
                }
              />
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmployeeList;
