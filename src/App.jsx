import React, { useState,useEffect } from "react";
import { useDebounce } from "react-use";
import Search from "./components/Search";
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import { updateSearchCount,getTrendingMovies } from "./appwrite";
import Header from "./components/Header";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  }
}



const App = () => {
  const [searchTerm,setSearchTerm] = useState("")
  const [error,setError] = useState(null)
  const [movieList,setMovieList] = useState([])
  const [loading,setLoading] = useState(false)
  const [debouncedSearchTerm,setDebouncedSearchTerm] = useState('')
  const [trendingMovies,setTrendingMovies] = useState([])

  useDebounce(() => setDebouncedSearchTerm(searchTerm),500,[searchTerm])

  const fetchMovies = async (query = '') => {
    setLoading(true);
    setError(null);
    try {
        const endpoint =  query ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}` :`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`
        const response = await fetch(endpoint,API_OPTIONS);
        if(!response.ok) {
          throw new Error("Failed to fetch movies");
        }
        const data = await response.json();
        
        if (data.Response === "False") {
          setError(data.Error);
          setMovieList([]);
          return
        }
        setMovieList(data.results || []);
        if (query && data.results.length > 0) {
          await updateSearchCount(query, data.results[0]);
        }
        setError(null);
        console.log(data);
    } catch (error) {
      console.log("Error fetching movies:", error);
      setError("Failed to fetch movies. Please try again later.");
    } finally {
      setLoading(false);
    }
  }


  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();
      setTrendingMovies(movies)
    } catch (error) {
        console.error("Error loading trending movies:", error);
    }
  }

  useEffect(()=> {
    fetchMovies(debouncedSearchTerm); // If it changed this useEffect will be recalled "searchterm"
  },[debouncedSearchTerm])

  useEffect(() => {
    loadTrendingMovies()
  },[])

  return (
    <main>

        <Header/>

        <div className="pattern"/>

        <div className="wrapper">
          <header>
            <img src="./hero-img.png" alt="" />
            <h1>Find <span className="text-gradient">Movies</span> You'll Enjoy Without Hassle</h1>

            <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
          </header>

          {trendingMovies.length > 0 && (
            <section className="trending">
              <h2>Trending Movies</h2>

              <ul>
                {trendingMovies.map((movie,index) => (
                  <li key={movie.$id}>
                    <p>{index + 1}</p>
                    <img src={movie.poster_url} alt={movie.title} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          
          <section className="all-movies">
            <h2>All Movies</h2>

            {loading ? (
              <Spinner/>
            ) : error ? (
              <p className="text-red-500">{error}</p>
            ) : (
              <ul>
                {movieList.map((movie) => (
                  <MovieCard key={movie.id} movie={movie}/>
                ))}
              </ul>
            )}
          </section>
        </div>
    </main>
  );
};

export default App;
