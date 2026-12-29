import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { fetchMovieById } from "../api/omdb";
import Poster from "../components/Poster";

const TYPE_LABELS = {
    movie: "Фильм",
    series: "Сериал",
    episode: "Эпизод",
    game: "Игра",
};

function translateDetailsError(raw) {
    if (/incorrect imdb id/i.test(raw || "")) {
        return "Некорректный идентификатор фильма.";
    }
    if (/not found/i.test(raw || "")) {
        return "Фильм с таким идентификатором не найден.";
    }
    return raw || "Не удалось загрузить данные о фильме.";
}

const valueOrDash = (value) => (value && value !== "N/A" ? value : "—");

function MovieDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // Предпросмотр из state карточки: заголовок и постер видны сразу,
    // пока грузятся полные сведения. При F5 state равен null — это нормально.
    const preview =
        location.state?.movie && location.state.movie.imdbID === id
            ? location.state.movie
            : null;

    const [movie, setMovie] = useState(null);
    const [status, setStatus] = useState("loading");
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadMovie() {
            setStatus("loading");
            setError(null);

            try {
                const data = await fetchMovieById(id, controller.signal);

                if (data.Response === "False") {
                    setStatus("error");
                    setError(translateDetailsError(data.Error));
                    return;
                }

                setMovie(data);
                setStatus("success");
            } catch (err) {
                if (err.name === "AbortError") return;
                setStatus("error");
                setError("Ошибка сети. Проверьте подключение и попробуйте снова.");
            }
        }

        loadMovie();

        return () => controller.abort();
    }, [id, attempt]);

    const goBack = () => navigate(-1);

    return (
        <section className="details">
            <div className="details__topbar">
                <button type="button" className="btn btn--ghost" onClick={goBack}>
                    ← Назад
                </button>
                <span className="details__crumb">
                    <Link to="/">Главная</Link>
                    <span aria-hidden="true"> / </span>
                    <Link to="/search">Поиск</Link>
                    <span aria-hidden="true"> / </span>
                    <span>Фильм</span>
                </span>
            </div>

            {status === "loading" && preview && (
                <article className="details__card details__card--preview">
                    <div className="details__poster-wrap">
                        <Poster
                            src={preview.Poster}
                            alt={preview.Title}
                            className="details__poster"
                        />
                    </div>
                    <div className="details__info">
                        <span className="details__eyebrow">
                            {TYPE_LABELS[preview.Type] || preview.Type} ·{" "}
                            {preview.Year}
                        </span>
                        <h1 className="details__title">{preview.Title}</h1>
                        <p className="details__loading-note" role="status">
                            <span className="spinner" aria-hidden="true" />
                            Загружаем полную информацию о фильме…
                        </p>
                        <div className="details__skeleton">
                            <div className="skeleton-line skeleton-line--wide" />
                            <div className="skeleton-line" />
                            <div className="skeleton-line" />
                            <div className="skeleton-line skeleton-line--short" />
                        </div>
                    </div>
                </article>
            )}

            {status === "loading" && !preview && (
                <div className="page-loader page-loader--tall" role="status">
                    <span className="spinner" aria-hidden="true" />
                    Загружаем данные о фильме…
                </div>
            )}

            {status === "error" && (
                <div className="details__error" role="alert">
                    {preview && (
                        <div className="details__poster-wrap details__poster-wrap--small">
                            <Poster
                                src={preview.Poster}
                                alt={preview.Title}
                                className="details__poster"
                            />
                        </div>
                    )}
                    <div className="details__error-text">
                        <h1 className="details__title">Фильм не найден</h1>
                        <p className="message">{error}</p>
                        <p className="details__error-hint">
                            Проверьте ссылку или вернитесь к поиску и выберите
                            фильм из списка.
                        </p>
                        <div className="details__actions">
                            <button
                                type="button"
                                className="btn btn--primary"
                                onClick={() => setAttempt((value) => value + 1)}
                            >
                                Повторить
                            </button>
                            <Link to="/search" className="btn btn--ghost">
                                К поиску
                            </Link>
                            <button
                                type="button"
                                className="btn btn--ghost"
                                onClick={goBack}
                            >
                                ← Назад
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {status === "success" && movie && (
                <article className="details__card">
                    <div className="details__poster-wrap">
                        <Poster
                            src={movie.Poster}
                            alt={movie.Title}
                            className="details__poster"
                        />
                    </div>

                    <div className="details__info">
                        <span className="details__eyebrow">
                            {TYPE_LABELS[movie.Type] || movie.Type} ·{" "}
                            {movie.Year} · {movie.Country}
                        </span>
                        <h1 className="details__title">{movie.Title}</h1>

                        <p className="details__meta">
                            <span>{valueOrDash(movie.Rated)}</span>
                            <span>{valueOrDash(movie.Runtime)}</span>
                            <span>{valueOrDash(movie.Genre)}</span>
                        </p>

                        <div className="details__rating">
                            <span className="details__score">
                                ★ {valueOrDash(movie.imdbRating)}
                            </span>
                            <span className="details__votes">
                                IMDb · {valueOrDash(movie.imdbVotes)} голосов
                            </span>
                        </div>

                        <div className="details__plot">
                            <h2>Сюжет</h2>
                            <p>
                                {movie.Plot && movie.Plot !== "N/A"
                                    ? movie.Plot
                                    : "Описание для этого фильма отсутствует."}
                            </p>
                        </div>

                        <dl className="details__facts">
                            <div>
                                <dt>Режиссёр</dt>
                                <dd>{valueOrDash(movie.Director)}</dd>
                            </div>
                            <div>
                                <dt>В ролях</dt>
                                <dd>{valueOrDash(movie.Actors)}</dd>
                            </div>
                            <div>
                                <dt>Сценарий</dt>
                                <dd>{valueOrDash(movie.Writer)}</dd>
                            </div>
                            <div>
                                <dt>Язык</dt>
                                <dd>{valueOrDash(movie.Language)}</dd>
                            </div>
                            <div>
                                <dt>Премьера</dt>
                                <dd>{valueOrDash(movie.Released)}</dd>
                            </div>
                            <div>
                                <dt>Награды</dt>
                                <dd>{valueOrDash(movie.Awards)}</dd>
                            </div>
                        </dl>

                        <div className="details__actions">
                            <button
                                type="button"
                                className="btn btn--primary"
                                onClick={goBack}
                            >
                                ← Назад
                            </button>
                            <Link to="/search" className="btn btn--ghost">
                                Искать другой фильм
                            </Link>
                        </div>
                    </div>
                </article>
            )}
        </section>
    );
}

export default MovieDetailsPage;
