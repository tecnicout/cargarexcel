import axios from 'axios';
import { ApiResponse } from '../types';

// Configuración base de Axios
const api = axios.create({
  baseURL: '/api',
  timeout: 30000, // 30 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para requests
api.interceptors.request.use(
  (config) => {
    // Aquí se puede agregar token de autenticación si es necesario
    // const token = localStorage.getItem('authToken');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    
    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Error en request:', error);
    return Promise.reject(error);
  }
);

// Interceptor para responses
api.interceptors.response.use(
  (response) => {
    console.log(`📥 ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ Error en response:', error.response?.data || error.message);
    
    // Manejo de errores comunes
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      // window.location.href = '/login';
    } else if (error.response?.status === 403) {
      // Forbidden
      console.error('Acceso denegado');
    } else if (error.response?.status >= 500) {
      // Server error
      console.error('Error del servidor');
    }
    
    return Promise.reject(error);
  }
);

// Función helper para manejo de errores
export const handleApiError = (error: any): ApiResponse => {
  if (error.response?.data) {
    return error.response.data;
  }
  
  return {
    success: false,
    message: 'Error de conexión',
    errors: [error.message || 'Error desconocido']
  };
};

export default api;
