import { Link, NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
    isActive ? "navbar__link navbar__link--active" : "navbar__link";

function Navbar() {
    return (
        <header className="navbar">
            <div className="navbar__inner">
                <Link to="/" className="navbar__brand">
                    <span aria-hidden="true">🎬</span>
                    Кино<span className="navbar__brand-accent">Поиск</span>
                </Link>

                <nav className="navbar__nav" aria-label="Основная навигация">
                    <NavLink to="/" end className={linkClass}>
                        Главная
                    </NavLink>
                    <NavLink to="/search" className={linkClass}>
                        Поиск фильмов
                    </NavLink>
                </nav>
            </div>
        </header>
    );
}

export default Navbar;
