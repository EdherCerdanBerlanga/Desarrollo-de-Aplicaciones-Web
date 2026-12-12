import { NavLink, Link } from 'react-router-dom';

const linkClass = ({ isActive }) => `nav-link${isActive ? ' active fw-semibold' : ''}`;

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-sm navbar-dark bg-primary" aria-label="Navegación principal">
      <div className="container">
        <Link className="navbar-brand" to="/">Eventos Académicos</Link>
        <ul className="navbar-nav ms-auto flex-row gap-3">
          <li className="nav-item"><NavLink end to="/" className={linkClass}>Inicio</NavLink></li>
          <li className="nav-item"><NavLink to="/eventos" className={linkClass}>Eventos</NavLink></li>
          <li className="nav-item"><NavLink to="/participantes" className={linkClass}>Participantes</NavLink></li>
        </ul>
      </div>
    </nav>
  );
}
