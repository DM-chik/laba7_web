const BASE_URL = "https://www.omdbapi.com/";

// Ключ OMDb API для лабораторной работы
export const OMDB_API_KEY = "6a3da0e0";

async function request(params, signal) {
    const url = new URL(BASE_URL);

    Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });

    const response = await fetch(url, { signal });

    if (!response.ok) {
        throw new Error(`Ошибка сети: ${response.status}`);
    }

    return response.json();
}

// Поиск по названию: { Search, totalResults, Response, Error }
export function searchMovies({ query, page = 1, signal }) {
    return request({ s: query, page, apikey: OMDB_API_KEY }, signal);
}

// Полные сведения о фильме для страницы /movie/:id
export function fetchMovieById(id, signal) {
    return request({ i: id, plot: "full", apikey: OMDB_API_KEY }, signal);
}
