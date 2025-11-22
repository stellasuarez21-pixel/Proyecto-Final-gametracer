import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './styles.css';
import './estilos/app.css';

// Layout / Header
import Encabezado from './componentes/header.jsx';

// Páginas
import PaginaPrincipal from './Paginas/Principal.jsx';
import Paginalibreria from './Paginas/Paginalibreria.jsx';
import ResenasPagina from './Paginas/ResenasPagina.jsx';
import StatsPage from './Paginas/PaginaEstadisticas.jsx';

function App() {
  return (
    <BrowserRouter>
      <Encabezado />
      <Routes>
        <Route path="/" element={<PaginaPrincipal />} />
        <Route path="/biblioteca" element={<Paginalibreria />} />
        <Route path="/reseñas" element={<ResenasPagina />} />
        <Route path="/estadisticas" element={<StatsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

const root = createRoot(document.getElementById('root'));
root.render(<App />);