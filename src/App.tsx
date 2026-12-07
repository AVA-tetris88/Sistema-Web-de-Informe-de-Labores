//npx supabase gen types typescript --project-id "pxndzjbdfcdoxjruihid" --schema public | Out-File -FilePath src/types/database.types.ts -Encoding utf8
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Inicio from './pages/Inicio';
import InformeLabores from './pages/InformeLabores'
import GestionUsuarios from './pages/GestionUsuarios';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta raíz: muestra el Login */} 
        <Route path="/" element={<Login />} />

        {/* Ruta del panel principal */}
        <Route path="/inicio" element={<Inicio />} />

        {/* Ruta del CRUD de informe de labores */}
        <Route path="/informe-labores" element={<InformeLabores />} />

        {/* Ruta del CRUD de gestión de usuarios */}
        <Route path="/gestion-usuarios" element={<GestionUsuarios />} />

        {/* Si el usuario escribe una ruta que no existe, lo redirige al inicio */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;