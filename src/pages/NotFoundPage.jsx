import { Link, useLocation } from "react-router-dom";

function NotFoundPage() {
    const location = useLocation();

    return (
        <section className="not-found">
            <div className="not-found__code" aria-hidden="true">
                404
            </div>
            <h1 className="not-found__title">Такой страницы нет</h1>
            <p className="not-found__text">
                Маршрут <code>{location.pathname}</code> не найден. Возможно,
                ссылка устарела или в адресе опечатка.
            </p>
            <div className="not-found__actions">
                <Link to="/" className="btn btn--primary">
                    На главную
                </Link>
                <Link to="/search" className="btn btn--ghost">
                    К поиску фильмов
                </Link>
            </div>
        </section>
    );
}

export default NotFoundPage;
