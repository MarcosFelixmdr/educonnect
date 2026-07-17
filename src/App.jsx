import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Usuarios from './pages/Usuarios';
import Cursos from './pages/Cursos';
import Matriculas from './pages/Matriculas';
import Sobre from './pages/Sobre';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Perfil from './pages/Perfil';
import CursoDetalhe from './pages/CursoDetalhe';
import ValidarCertificado from './pages/ValidarCertificado';
import AcessibilidadeMenu from './components/AcessibilidadeMenu';
import ConquistaToast, { verificarNovasConquistas } from './components/ConquistaToast';

function App() {
  useEffect(() => {
    const check = () => {
      const stored = localStorage.getItem('user');
      if (stored) {
        try {
          const user = JSON.parse(stored);
          if (user && user.id && user.tipo === 'APRENDIZ') {
            verificarNovasConquistas(user.id);
          }
        } catch {}
      }
    };
    check();
    const interval = setInterval(check, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/cursos" element={<Cursos />} />
            <Route path="/matriculas" element={<Matriculas />} />
            <Route path="/sobre" element={<Sobre />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/cursos/:id" element={<CursoDetalhe />} />
            <Route path="/validar-certificado/:hash" element={<ValidarCertificado />} />
          </Routes>
        </main>
        <Footer />
        <AcessibilidadeMenu />
        <ConquistaToast />
      </div>
    </BrowserRouter>
  );
}

export default App;

