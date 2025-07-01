import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';

import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard/Dashboard';
import EmployeeList from './pages/Employees/EmployeeList';
import EmployeeForm from './pages/Employees/EmployeeForm';
import EmployeeDetail from './pages/Employees/EmployeeDetail';
import ExcelUpload from './pages/Upload/ExcelUpload';
import UploadHistory from './pages/Upload/UploadHistory';
import UploadDetail from './pages/Upload/UploadDetail';

const App: React.FC = () => {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Layout>
        <Routes>
          {/* Ruta principal - redirige al dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Dashboard */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Empleados */}
          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/employees/new" element={<EmployeeForm />} />
          <Route path="/employees/:id" element={<EmployeeDetail />} />
          <Route path="/employees/:id/edit" element={<EmployeeForm />} />
          
          {/* Carga de archivos */}
          <Route path="/upload" element={<ExcelUpload />} />
          <Route path="/upload/history" element={<UploadHistory />} />
          <Route path="/upload/batches/:id" element={<UploadDetail />} />
          
          {/* Ruta 404 */}
          <Route 
            path="*" 
            element={
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <h2>Página no encontrada</h2>
                <p>La página que busca no existe.</p>
              </Box>
            } 
          />
        </Routes>
      </Layout>
    </Box>
  );
};

export default App;
