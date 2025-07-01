import React, { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  TextField,
  InputAdornment,
  TablePagination,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Badge,
  Stack,
  Divider,
} from '@mui/material';
import {
  CloudUpload,
  Preview,
  Save,
  Download,
  Search,
  GetApp,
  Visibility,
  Warning,
  ErrorOutline,
  CheckCircleOutline,
  ExpandMore,
  FileDownload,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { uploadService } from '../../services/uploadService';
import { Employee } from '../../types';

interface PreviewData {
  headers: string[];
  data: any[][];
  totalRows: number;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

const ExcelUpload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Estados para mejoras de UX
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedTab, setSelectedTab] = useState(0);
  const [showStatistics, setShowStatistics] = useState(true);

  // Datos filtrados y paginados
  const filteredEmployees = useMemo(() => {
    if (!searchTerm) return employees;
    
    return employees.filter(employee => 
      Object.values(employee).some(value => 
        value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [employees, searchTerm]);

  const paginatedEmployees = useMemo(() => {
    const startIndex = currentPage * rowsPerPage;
    return filteredEmployees.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredEmployees, currentPage, rowsPerPage]);  const statisticsData = useMemo(() => {
    if (!validation || !previewData) return null;

    const totalRows = previewData.totalRows;
    const validRows = employees.length;
    const failedRows = totalRows - validRows;
    const warningRows = validation.warnings.length;
    const processingRate = totalRows > 0 ? ((validRows / totalRows) * 100).toFixed(1) : '0';

    return {
      totalRows,
      validRows,
      errorRows: failedRows, // Filas que fallaron, no número de errores
      warningRows,
      processingRate: parseFloat(processingRate),
      hasErrors: failedRows > 0,
      hasWarnings: warningRows > 0,
      isComplete: totalRows === validRows + failedRows,
      failedRows, // Agregar esta propiedad para usar en las estadísticas
      actualErrorCount: validation.errors.length, // Número real de mensajes de error
    };
  }, [validation, previewData, employees]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewData(null);
      setValidation(null);
      setUploadResult(null);
      previewExcelFile(selectedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    multiple: false,
  });
  const previewExcelFile = async (file: File) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await uploadService.previewExcel(formData);
      
      if (response.success && response.data) {
        setPreviewData(response.data.preview);
        setValidation(response.data.validation);
        setEmployees(response.data.employees || []);
      } else {
        // Manejar respuesta de error del servidor
        setValidation({
          isValid: false,
          errors: response.errors || [response.message || 'Error al procesar el archivo'],
          warnings: [],
        });
        setPreviewData(null);
        setEmployees([]);
      }
    } catch (error: any) {
      console.error('Error previewing file:', error);
      
      let errorMessages = ['Error al procesar el archivo'];
      
      if (error.response?.data?.errors) {
        errorMessages = error.response.data.errors;
      } else if (error.response?.data?.message) {
        errorMessages = [error.response.data.message];
      } else if (error.message) {
        errorMessages = [error.message];
      }
      
      setValidation({
        isValid: false,
        errors: errorMessages,
        warnings: [],
      });
      setPreviewData(null);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await uploadService.downloadTemplate();
    } catch (error) {
      console.error('Error al descargar plantilla:', error);
      alert('Error al descargar la plantilla. Inténtalo de nuevo.');
    }
  };

  const handleUpload = async () => {
    if (!file || !validation?.isValid) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await uploadService.uploadExcel(formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      setUploadResult(response.data);
    } catch (error: any) {
      console.error('Error uploading file:', error);
      setUploadResult({
        success: false,
        message: error.response?.data?.message || 'Error al cargar el archivo',
      });
    } finally {
      setUploading(false);
    }
  };
  const resetUpload = () => {
    setFile(null);
    setPreviewData(null);
    setValidation(null);
    setUploadResult(null);
    setUploadProgress(0);
    setEmployees([]);
    setSearchTerm('');
    setCurrentPage(0);
    setSelectedTab(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setCurrentPage(0); // Reset to first page when searching
  };
  const handleChangePage = (_: unknown, newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setCurrentPage(0);
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const exportValidationResults = () => {
    if (!validation) return;

    const results = {
      summary: statisticsData,
      errors: validation.errors,
      warnings: validation.warnings,
      validEmployees: employees,
      timestamp: new Date().toISOString(),
      filename: file?.name || 'unknown',
    };

    const dataStr = JSON.stringify(results, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `validation_results_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        📊 Carga de Archivo Excel
      </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Carga un archivo Excel (.xlsx, .xls) con información de empleados para procesarlo y almacenarlo en la base de datos.
      </Typography>

      {/* Template Download Button */}
      <Box sx={{ mb: 3, textAlign: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={handleDownloadTemplate}
          size="large"
        >
          📥 Descargar Plantilla Excel
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Descarga la plantilla con el formato correcto y ejemplos de datos
        </Typography>
      </Box>

      {/* Upload Result */}
      {uploadResult && (
        <Alert 
          severity={uploadResult.success ? 'success' : 'error'} 
          sx={{ mb: 3 }}
          action={
            uploadResult.success && (
              <Button color="inherit" size="small" onClick={resetUpload}>
                Cargar Otro
              </Button>
            )
          }
        >
          {uploadResult.message}
          {uploadResult.success && uploadResult.summary && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="body2">
                • Registros procesados: {uploadResult.summary.total}
              </Typography>
              <Typography variant="body2">
                • Registros guardados: {uploadResult.summary.saved}
              </Typography>
              <Typography variant="body2">
                • Registros con errores: {uploadResult.summary.errors}
              </Typography>
            </Box>
          )}
        </Alert>
      )}

      {/* Upload Progress */}
      {uploading && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Procesando archivo...
          </Typography>
          <LinearProgress variant="determinate" value={uploadProgress} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {uploadProgress}% completado
          </Typography>
        </Paper>
      )}

      {!uploadResult?.success && (
        <>
          {/* File Drop Zone */}
          <Paper
            {...getRootProps()}
            sx={{
              p: 4,
              mb: 3,
              border: '2px dashed',
              borderColor: isDragActive ? 'primary.main' : 'grey.300',
              backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                borderColor: 'primary.main',
                backgroundColor: 'action.hover',
              },
            }}
          >
            <input {...getInputProps()} />
            <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {isDragActive
                ? 'Suelta el archivo aquí...'
                : 'Arrastra un archivo Excel aquí o haz clic para seleccionar'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Formatos soportados: .xlsx, .xls
            </Typography>
            {file && (
              <Chip
                label={file.name}
                color="primary"
                sx={{ mt: 2 }}
                onDelete={() => resetUpload()}
              />
            )}
          </Paper>

          {/* Loading */}
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
              <CircularProgress />
              <Typography sx={{ ml: 2 }}>Procesando archivo...</Typography>
            </Box>
          )}          {/* Validation Results */}
          {validation && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  📋 Resultado de la Validación
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    startIcon={<FileDownload />}
                    onClick={exportValidationResults}
                    variant="outlined"
                  >
                    Exportar Resultados
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => setShowStatistics(!showStatistics)}
                  >
                    <ExpandMore sx={{ transform: showStatistics ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }} />
                  </IconButton>
                </Stack>
              </Box>

              {/* Estadísticas principales */}
              {statisticsData && showStatistics && (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6} sm={3}>
                    <Card sx={{ textAlign: 'center', bgcolor: 'rgba(33, 150, 243, 0.1)' }}>
                      <CardContent sx={{ py: 2 }}>
                        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                          {statisticsData.totalRows}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Filas
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Card sx={{ textAlign: 'center', bgcolor: 'rgba(76, 175, 80, 0.1)' }}>
                      <CardContent sx={{ py: 2 }}>
                        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                          {statisticsData.validRows}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Válidas
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Card sx={{ textAlign: 'center', bgcolor: 'rgba(244, 67, 54, 0.1)' }}>
                      <CardContent sx={{ py: 2 }}>
                        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                          {statisticsData.errorRows}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Con Errores
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Card sx={{ textAlign: 'center', bgcolor: 'rgba(255, 152, 0, 0.1)' }}>
                      <CardContent sx={{ py: 2 }}>
                        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                          {statisticsData.processingRate}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Tasa Éxito
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              )}

              {/* Progreso visual */}
              {statisticsData && (
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Progreso de Validación</Typography>
                    <Typography variant="body2">{statisticsData.processingRate}%</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={statisticsData.processingRate} 
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              )}

              {/* Pestañas para errores y advertencias */}              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={selectedTab} onChange={handleTabChange}>
                  <Tab 
                    label={
                      <Badge badgeContent={statisticsData?.actualErrorCount || 0} color="error">
                        Errores
                      </Badge>
                    } 
                  />
                  <Tab 
                    label={
                      <Badge badgeContent={validation.warnings.length} color="warning">
                        Advertencias
                      </Badge>
                    } 
                  />
                  <Tab 
                    label={
                      <Badge badgeContent={employees.length} color="success">
                        Datos Válidos
                      </Badge>
                    } 
                  />
                </Tabs>
              </Box>              {/* Contenido de las pestañas */}
              {selectedTab === 0 && (
                <>
                  {validation.errors.length > 0 ? (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ErrorOutline /> Errores de Validación Encontrados ({validation.errors.length} problemas en {statisticsData?.failedRows || 0} filas):
                      </Typography>
                      <Box sx={{ maxHeight: '400px', overflow: 'auto' }}>
                        {validation.errors.map((error, index) => (
                          <Accordion key={index} sx={{ mb: 1 }}>
                            <AccordionSummary expandIcon={<ExpandMore />}>
                              <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                                Problema #{index + 1}
                              </Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  fontFamily: 'monospace', 
                                  fontSize: '0.875rem',
                                  whiteSpace: 'pre-line',
                                  lineHeight: 1.4,
                                  backgroundColor: 'rgba(211, 47, 47, 0.1)',
                                  p: 2,
                                  borderRadius: 1,
                                }}
                              >
                                {error}
                              </Typography>
                            </AccordionDetails>
                          </Accordion>
                        ))}
                      </Box>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                        💡 <strong>Resumen:</strong>
                      </Typography>
                      <Typography variant="body2" sx={{ fontSize: '0.875rem', mt: 1 }}>
                        • <strong>{statisticsData?.totalRows || 0}</strong> filas encontradas en el archivo<br/>
                        • <strong>{statisticsData?.validRows || 0}</strong> filas procesadas correctamente<br/>
                        • <strong>{statisticsData?.failedRows || 0}</strong> filas con errores<br/>
                        • <strong>{validation.errors.length}</strong> problemas de validación detectados
                      </Typography>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                        🔧 <strong>Consejos automáticos:</strong>
                      </Typography>
                      <Typography variant="body2" sx={{ fontSize: '0.875rem', mt: 1 }}>
                        • Verifica que todas las columnas requeridas estén presentes<br/>
                        • Asegúrate de que las fechas estén en formato correcto (YYYY-MM-DD)<br/>
                        • Revisa que los emails tengan formato válido<br/>
                        • Confirma que no haya documentos duplicados
                      </Typography>
                    </Alert>
                  ) : (statisticsData?.failedRows || 0) > 0 ? (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                        ⚠️ Filas no procesadas
                      </Typography>
                      <Typography variant="body2">
                        Se encontraron {statisticsData?.failedRows || 0} filas que no pudieron ser procesadas, 
                        pero no se generaron mensajes de error específicos. Esto puede deberse a:
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        • Filas completamente vacías<br/>
                        • Datos faltantes en campos requeridos<br/>
                        • Formatos de datos inconsistentes
                      </Typography>
                    </Alert>
                  ) : (
                    <Alert severity="success" sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                        ✅ ¡Sin errores encontrados!
                      </Typography>
                      <Typography variant="body2">
                        Todas las filas del archivo han sido validadas correctamente.
                      </Typography>
                    </Alert>
                  )}
                </>
              )}

              {selectedTab === 1 && validation.warnings.length > 0 && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Warning /> Advertencias ({validation.warnings.length}):
                  </Typography>
                  <Box sx={{ maxHeight: '300px', overflow: 'auto' }}>
                    {validation.warnings.map((warning, index) => (
                      <Box key={index} sx={{ mb: 1, p: 2, backgroundColor: 'rgba(255, 152, 0, 0.1)', borderRadius: 1 }}>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                          {warning}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Alert>
              )}              {selectedTab === 2 && validation.isValid && validation.errors.length === 0 && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircleOutline /> Archivo validado correctamente
                  </Typography>
                  <Typography variant="body2">
                    Todos los datos han sido validados correctamente. Puedes proceder con la carga.
                  </Typography>
                  <Box sx={{ mt: 2, p: 2, backgroundColor: 'rgba(76, 175, 80, 0.1)', borderRadius: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                      📊 Resumen de validación exitosa:
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      • <strong>{statisticsData?.totalRows || 0}</strong> filas analizadas en el archivo<br/>
                      • <strong>{employees.length}</strong> empleados listos para procesar<br/>
                      • <strong>0</strong> errores de validación<br/>
                      • <strong>{validation.warnings.length}</strong> advertencias menores<br/>
                      • <strong>{statisticsData?.processingRate || 0}%</strong> tasa de éxito
                    </Typography>
                  </Box>
                </Alert>
              )}
            </Paper>
          )}          {/* Preview and Actions */}
          {previewData && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Visibility /> Vista Previa de Datos
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {filteredEmployees.length} de {employees.length} registros
                    {searchTerm && ` (filtrados por "${searchTerm}")`}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="flex-end">
                    <Button
                      variant="outlined"
                      startIcon={<Preview />}
                      onClick={() => setShowPreviewDialog(true)}
                      size="small"
                    >
                      Ver Todos
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<Save />}
                      onClick={handleUpload}
                      disabled={!validation?.isValid || uploading}
                      size="small"
                    >
                      Procesar y Guardar
                    </Button>
                  </Stack>
                </Grid>
              </Grid>

              {/* Búsqueda */}
              <Box sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Buscar en los datos..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ maxWidth: 400 }}
                />
              </Box>

              {/* Tabla de vista previa responsiva */}
              <Box sx={{ overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 400, border: '1px solid', borderColor: 'divider' }}>
                  <Table size="small" stickyHeader sx={{ minWidth: { xs: 300, md: 800 } }}>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', minWidth: 50 }}>
                          #
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', minWidth: 120, display: { xs: 'none', sm: 'table-cell' } }}>
                          Documento
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', minWidth: 180 }}>
                          Nombre Completo
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', minWidth: 120, display: { xs: 'none', md: 'table-cell' } }}>
                          Empresa
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', minWidth: 120, display: { xs: 'none', md: 'table-cell' } }}>
                          Cargo
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', minWidth: 100, display: { xs: 'none', lg: 'table-cell' } }}>
                          Fecha Ingreso
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', minWidth: 120, display: { xs: 'none', lg: 'table-cell' } }}>
                          Teléfono
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', minWidth: 200 }}>
                          Email
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedEmployees.map((employee, index) => (
                        <TableRow 
                          key={index}
                          sx={{ 
                            '&:nth-of-type(odd)': { backgroundColor: 'rgba(0, 0, 0, 0.02)' },
                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                          }}
                        >
                          <TableCell sx={{ fontSize: '0.8rem' }}>
                            {currentPage * rowsPerPage + index + 1}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem', fontFamily: 'monospace', display: { xs: 'none', sm: 'table-cell' } }}>
                            {employee.documentNumber || '-'}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem', fontWeight: 'medium' }}>
                            <Box>
                              {employee.fullName || '-'}
                              {/* Información compacta para móviles */}
                              <Box sx={{ display: { xs: 'block', sm: 'none' }, mt: 0.5 }}>
                                <Typography variant="caption" color="text.secondary">
                                  Doc: {employee.documentNumber || '-'}
                                </Typography>
                                <br />
                                <Typography variant="caption" color="text.secondary">
                                  {employee.company || '-'} • {employee.currentPosition || '-'}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem', display: { xs: 'none', md: 'table-cell' } }}>
                            {employee.company || '-'}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem', display: { xs: 'none', md: 'table-cell' } }}>
                            {employee.currentPosition || '-'}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem', display: { xs: 'none', lg: 'table-cell' } }}>
                            {employee.startDate ? new Date(employee.startDate).toLocaleDateString() : '-'}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem', fontFamily: 'monospace', display: { xs: 'none', lg: 'table-cell' } }}>
                            {employee.phoneNumber || '-'}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem' }}>
                            <Box>
                              {employee.email || '-'}
                              {/* Información adicional para móviles */}
                              <Box sx={{ display: { xs: 'block', lg: 'none' }, mt: 0.5 }}>
                                <Typography variant="caption" color="text.secondary">
                                  Tel: {employee.phoneNumber || '-'}
                                </Typography>
                                {employee.startDate && (
                                  <>
                                    <br />
                                    <Typography variant="caption" color="text.secondary">
                                      Ingreso: {new Date(employee.startDate).toLocaleDateString()}
                                    </Typography>
                                  </>
                                )}
                              </Box>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Paginación */}
                <TablePagination
                  component="div"
                  count={filteredEmployees.length}
                  page={currentPage}
                  onPageChange={handleChangePage}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  labelRowsPerPage="Filas por página:"
                  labelDisplayedRows={({ from, to, count }) => 
                    `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
                  }
                  sx={{
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    '& .MuiTablePagination-toolbar': {
                      minHeight: 52,
                    },
                    '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                      fontSize: '0.875rem',
                    },
                  }}
                />
              </Box>
            </Paper>
          )}
        </>
      )}      {/* Preview Dialog Mejorado */}
      <Dialog
        open={showPreviewDialog}
        onClose={() => setShowPreviewDialog(false)}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: { height: '90vh' }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Vista Previa Completa - {employees.length} Registros</Typography>
          <Box>
            <Tooltip title="Exportar como JSON">
              <IconButton onClick={exportValidationResults} size="small">
                <GetApp />
              </IconButton>
            </Tooltip>
            <IconButton onClick={() => setShowPreviewDialog(false)} size="small">
              <Typography variant="body2">✕</Typography>
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          {employees.length > 0 && (
            <Box sx={{ p: 2 }}>
              {/* Búsqueda en el diálogo */}
              <TextField
                fullWidth
                size="small"
                placeholder="Buscar en todos los registros..."
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2, maxWidth: 400 }}
              />

              <TableContainer sx={{ height: 'calc(90vh - 200px)' }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        #
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Documento
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Nombre Completo
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Email
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Empresa
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Cargo
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Departamento
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Salario
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Fecha Ingreso
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
                        Teléfono
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredEmployees.map((employee, index) => (
                      <TableRow 
                        key={index}
                        sx={{ 
                          '&:nth-of-type(odd)': { backgroundColor: 'rgba(0, 0, 0, 0.02)' },
                          '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                        }}
                      >
                        <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                          {index + 1}
                        </TableCell>
                        <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                          {employee.documentNumber || employee.uniqueCode || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem', fontWeight: 'medium' }}>
                          {employee.fullName || `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>
                          {employee.email || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>
                          {employee.company || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>
                          {employee.currentPosition || employee.position || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>
                          {employee.department || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>
                          {employee.salary ? `$${Number(employee.salary).toLocaleString()}` : '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>
                          {employee.startDate || employee.hireDate 
                            ? new Date(employee.startDate || employee.hireDate).toLocaleDateString()
                            : '-'
                          }
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>
                          {employee.phoneNumber || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Estadísticas en el pie del diálogo */}
              <Box sx={{ 
                position: 'sticky', 
                bottom: 0, 
                backgroundColor: 'background.paper', 
                borderTop: '1px solid',
                borderColor: 'divider',
                p: 2,
                mt: 2
              }}>
                <Typography variant="body2" color="text.secondary">
                  Mostrando {filteredEmployees.length} de {employees.length} registros
                  {searchTerm && ` • Filtro activo: "${searchTerm}"`}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Stack direction="row" spacing={2}>
            <Button 
              onClick={exportValidationResults} 
              startIcon={<FileDownload />}
              variant="outlined"
            >
              Exportar Datos
            </Button>
            <Button 
              onClick={() => setShowPreviewDialog(false)}
              variant="contained"
            >
              Cerrar
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ExcelUpload;
