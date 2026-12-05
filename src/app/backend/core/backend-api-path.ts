import { environment } from '../../../environments/environment';

const BACKEND_BASE = environment.backendApiUrl.replace(/\/+$/, '');
//const FRONTEND_BASE = environment.frontendApiUrl.replace(/\/+$/, '');

export const BACKEND_API_PATH = {
  auth: {
    login: `${BACKEND_BASE}/api/Auth/Login`,
    refresh: `${BACKEND_BASE}/api/Auth/Refresh`,
    logout: `${BACKEND_BASE}/api/Auth/Logout`,
    me: `${BACKEND_BASE}/api/Auth/Me`,
  },
  users: {
    base: `${BACKEND_BASE}/api/Users`,
    byId: (id: string | number) => `${BACKEND_BASE}/api/Users/${id}`,
    assignRoles: (id: string | number) => `${BACKEND_BASE}/api/Users/${id}/roles`,
  },
  roles: {
    base: `${BACKEND_BASE}/api/Roles`,
    byId: (id: string | number) => `${BACKEND_BASE}/api/Roles/${id}`,
    assignPermissions: (id: string | number) => `${BACKEND_BASE}/api/Roles/${id}/permissions`,
  },
  services: {
    addNew: `${BACKEND_BASE}/api/Service/AddNewService`,
    getAll: `${BACKEND_BASE}/api/Service/GetAll`,
    getById: (id: string | number) => `${BACKEND_BASE}/api/Service/GetService/${id}`,
    deleteById: (id: string | number) => `${BACKEND_BASE}/api/Service/DeleteService/${id}`,
    updateById: (id: string | number) => `${BACKEND_BASE}/api/Service/UpdateServiceById/${id}`,
  },
  pages: {
    aboutUs: `${BACKEND_BASE}/api/Pages/AboutUs`,
    vision: `${BACKEND_BASE}/api/Pages/Vision`,
    mission: `${BACKEND_BASE}/api/Pages/Mission`,
    products: `${BACKEND_BASE}/api/Pages/Products`,
    careers: `${BACKEND_BASE}/api/Pages/Careers`,
    contactUs: `${BACKEND_BASE}/api/Pages/ContactUs`,
  },
} as const;
