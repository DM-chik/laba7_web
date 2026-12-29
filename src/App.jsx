import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import "./App.css";

// Дополнительное задание: динамическая подгрузка страниц (React.lazy + Suspense)
const HomePage = lazy(() => import("./pages/HomePage"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const MovieDetailsPage = lazy(() => import("./pages/MovieDetailsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

function App() {
    return (
        <div className="app">
            <Navbar />

            <main className="app__main">
                <Suspense
                    fallback={
                        <div className="page-loader" role="status">
                            <span className="spinner" aria-hidden="true" />
                            Загрузка страницы…
                        </div>
                    }
                >
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/search" element={<SearchPage />} />
                        <Route path="/movie/:id" element={<MovieDetailsPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                </Suspense>
            </main>

            <footer className="app__footer">
                <p>Учебный SPA-проект «КиноПоиск» · данные OMDb API</p>
                <Link to="/search">Открыть поиск</Link>
            </footer>
        </div>
    );
}

export default App;
