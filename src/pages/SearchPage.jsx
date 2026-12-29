import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchMovies } from "../api/omdb";
import MovieCard from "../components/MovieCard";

const EXAMPLES = ["Matrix", "Inception", "Interstellar"];

function SearchPage() {
    // Дополнительное задание: синхронизация поиска с URL (?q=Matrix)
    const [searchParams, setSearchParams] = useSearchParams();
    const urlQuery = searchParams.get("q")?.trim() || "";

    const [query, setQuery] = useState(urlQuery);
    const [movies, setMovies] = useState([]);
    const [status, setStatus] = useState(urlQuery ? "loading" : "idle");
    const [error, setError] = useState(null);
    const [lastQuery, setLastQuery] = useState(urlQuery);
    const abortRef = useRef(null);

    // Если адрес изменили извне (кнопка «Назад» в браузере) — синхронизируем поле
    useEffect(() => {
        setQuery(urlQuery);
    }, [urlQuery]);

    // Запрос к OMDb при изменении параметра ?q=
    useEffect(() => {
        if (!urlQuery) {
            abortRef.current?.abort();
            setMovies([]);
            setError(null);
            setStatus("idle");
            return undefined;
        }

        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        async function load() {
            setStatus("loading");
            setError(null);
            setLastQuery(urlQuery);

            try {
                const data = await searchMovies({
                    query: urlQuery,
                    signal: controller.signal,
                });

                if (data.Response === "False") {
                    setMovies([]);
                    if (/not found/i.test(data.Error || "")) {
                        setStatus("empty");
                    } else {
                        setStatus("error");
                        setError(data.Error || "Неизвестная ошибка OMDb");
                    }
                    return;
                }

                setMovies(data.Search || []);
                setStatus("success");
            } catch (err) {
                if (err.name === "AbortError") return;
                setMovies([]);
                setStatus("error");
                setError("Не удалось выполнить запрос. Проверьте подключение к сети.");
            }
        }

        load();

        return () => controller.abort();
    }, [urlQuery]);

    function handleSubmit(event) {
        event.preventDefault();
        const value = query.trim();

        if (!value) {
            setStatus("error");
            setError("Введите название фильма");
            return;
        }

        if (value === urlQuery) {
            return;
        }

        setSearchParams({ q: value });
    }

    function handleExample(value) {
        setQuery(value);
        setSearchParams({ q: value });
    }

    function handleReset() {
        setQuery("");
        setError(null);
        setStatus("idle");
        setMovies([]);
        setSearchParams({});
    }

    return (
        <div className="search-page">
            <div className="search-page__head">
                <span className="home__eyebrow">Поиск по базе OMDb</span>
                <h1 className="search-page__title">Поиск фильмов</h1>
                <p className="search-page__subtitle">
                    Введите название — запрос сохранится в адресе страницы, им
                    можно поделиться ссылкой.
                </p>
            </div>

            <form className="search" onSubmit={handleSubmit} role="search">
                <span className="search__icon" aria-hidden="true">
                    🔎
                </span>
                <input
                    type="search"
                    className="search__input"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Например: Matrix"
                    aria-label="Название фильма"
                />
                <button
                    type="submit"
                    className="btn btn--primary search__button"
                    disabled={status === "loading"}
                >
                    {status === "loading" ? "Ищем…" : "Найти"}
                </button>
            </form>

            <div className="search-page__examples">
                <span>Попробуйте:</span>
                {EXAMPLES.map((example) => (
                    <button
                        key={example}
                        type="button"
                        className="hint__chip"
                        onClick={() => handleExample(example)}
                    >
                        {example}
                    </button>
                ))}
            </div>

            {urlQuery && (
                <div className="search-page__url-hint">
                    URL запроса: <code>?q={urlQuery}</code>
                </div>
            )}

            {status === "idle" && (
                <div className="hint">
                    <p>
                        Начните поиск: введите название фильма и нажмите «Найти».
                    </p>
                </div>
            )}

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
                    <h2>Ошибка поиска</h2>
                    <p>{error}</p>
                    {lastQuery && (
                        <button
                            type="button"
                            className="btn btn--primary"
                            onClick={() => setSearchParams({ q: lastQuery })}
                        >
                            Повторить
                        </button>
                    )}
                </div>
            )}

            {status === "empty" && (
                <div className="message">
                    <h2>Ничего не найдено</h2>
                    <p>
                        По запросу «{lastQuery}» фильмов не найдено. Попробуйте
                        другое название.
                    </p>
                </div>
            )}

            {status === "success" && (
                <section className="search-page__results">
                    <div className="results-bar">
                        <p className="results-bar__count">
                            Найдено: <strong>{movies.length}</strong>
                        </p>
                        <button
                            type="button"
                            className="link-button"
                            onClick={handleReset}
                        >
                            Очистить поиск
                        </button>
                    </div>

                    {movies.length === 0 ? (
                        <div className="message">
                            <h2>Ничего не найдено</h2>
                            <p>Попробуйте изменить запрос.</p>
                        </div>
                    ) : (
                        <div className="movie-grid">
                            {movies.map((movie) => (
                                <MovieCard key={movie.imdbID} movie={movie} />
                            ))}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

export default SearchPage;
