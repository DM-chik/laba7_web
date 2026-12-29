import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { searchMovies } from "../api/omdb";
import MovieCard from "../components/MovieCard";

const FEATURED_QUERY = "Marvel";

function HomePage() {
    const [movies, setMovies] = useState([]);
    const [status, setStatus] = useState("loading");
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    // Автоматическая загрузка популярной подборки при открытии главной
    useEffect(() => {
        const controller = new AbortController();

        async function loadFeatured() {
            setStatus("loading");
            setError(null);

            try {
                const data = await searchMovies({
                    query: FEATURED_QUERY,
                    signal: controller.signal,
                });

                if (data.Response === "False") {
                    throw new Error(data.Error || "Не удалось загрузить подборку");
                }

                setMovies(data.Search || []);
                setStatus("success");
            } catch (err) {
                if (err.name === "AbortError") return;
                setStatus("error");
                setError(err.message || "Ошибка сети");
            }
        }

        loadFeatured();

        return () => controller.abort();
    }, [attempt]);

    return (
        <div className="home">
            <section className="home__hero">
                <div className="home__hero-text">
                    <span className="home__eyebrow">
                        SPA · React Router · OMDb API
                    </span>
                    <h1 className="home__title">
                        Фильмы, которые
                        <br />
                        <span className="home__title-accent">
                            хочется пересмотреть
                        </span>
                    </h1>
                    <p className="home__lead">
                        Найдите фильм по названию, откройте подробную карточку с
                        постером, рейтингом и полным описанием. Переходы между
                        страницами происходят без перезагрузки.
                    </p>
                    <div className="home__actions">
                        <Link to="/search" className="btn btn--primary">
                            Найти фильм
                        </Link>
                        <a href="#featured" className="btn btn--ghost">
                            Популярное ↓
                        </a>
                    </div>
                    <ul className="home__facts">
                        <li>
                            <strong>3</strong>
                            <span>маршрута SPA</span>
                        </li>
                        <li>
                            <strong>∞</strong>
                            <span>фильмов в базе OMDb</span>
                        </li>
                        <li>
                            <strong>0</strong>
                            <span>перезагрузок страницы</span>
                        </li>
                    </ul>
                </div>

                <div className="home__hero-art" aria-hidden="true">
                    <div className="hero-card hero-card--back">★★★★★</div>
                    <div className="hero-card hero-card--mid">🎞️</div>
                    <div className="hero-card hero-card--front">
                        <span className="hero-card__badge">Топ выбор</span>
                        <span className="hero-card__emoji">🍿</span>
                        <span className="hero-card__caption">
                            Вечер кино начинается здесь
                        </span>
                    </div>
                </div>
            </section>

            <section className="home__section" id="featured">
                <div className="section-head">
                    <div>
                        <h2 className="section-head__title">Популярное сейчас</h2>
                        <p className="section-head__subtitle">
                            Автоматическая подборка по запросу «{FEATURED_QUERY}»
                        </p>
                    </div>
                    <Link to="/search" className="section-head__link">
                        Весь поиск →
                    </Link>
                </div>

                {status === "loading" && (
                    <div className="movie-grid" aria-busy="true">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <div className="skeleton-card" key={index}>
                                <div className="skeleton-card__poster" />
                                <div className="skeleton-card__line" />
                                <div className="skeleton-card__line skeleton-card__line--short" />
                            </div>
                        ))}
                    </div>
                )}

                {status === "error" && (
                    <div className="message message--error" role="alert">
                        <h2>Не удалось загрузить подборку</h2>
                        <p>{error}</p>
                        <button
                            type="button"
                            className="btn btn--primary"
                            onClick={() => setAttempt((value) => value + 1)}
                        >
                            Повторить
                        </button>
                    </div>
                )}

                {status === "success" && (
                    <div className="movie-grid">
                        {movies.map((movie) => (
                            <MovieCard key={movie.imdbID} movie={movie} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default HomePage;
