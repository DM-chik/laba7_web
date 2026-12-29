import { Link } from "react-router-dom";
import Poster from "./Poster";

const TYPE_LABELS = {
    movie: "Фильм",
    series: "Сериал",
    episode: "Эпизод",
    game: "Игра",
};

function MovieCard({ movie }) {
    return (
        <article className="movie-card">
            <Link
                to={`/movie/${movie.imdbID}`}
                state={{ movie }}
                className="movie-card__link"
            >
                <div className="movie-card__poster">
                    <Poster
                        src={movie.Poster}
                        alt={movie.Title}
                        className="movie-card__img"
                    />
                    <span className="movie-card__type">
                        {TYPE_LABELS[movie.Type] || movie.Type}
                    </span>
                </div>
                <div className="movie-card__body">
                    <h3 className="movie-card__title">{movie.Title}</h3>
                    <p className="movie-card__meta">
                        <span>{movie.Year}</span>
                        <span className="movie-card__more">Подробнее →</span>
                    </p>
                </div>
            </Link>
        </article>
    );
}

export default MovieCard;
