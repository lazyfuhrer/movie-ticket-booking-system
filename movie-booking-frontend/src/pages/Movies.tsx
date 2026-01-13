import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api.js";
import MovieCard from "../components/MovieCard.js";

interface Movie {
  id: string;
  name: string;
  posterUrl: string;
  description: string;
  shows: Show[];
}

interface Show {
  id: string;
  showTime: string;
}

const Movies: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async (): Promise<void> => {
    try {
      const response = await api.get("/movies");
      setMovies(response.data || []);
    } catch (error) {
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container mx-auto p-4">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Movies</h1>
      {movies.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">No movies available at the moment.</p>
          <p className="text-sm text-gray-500">
            Run <code className="bg-gray-100 px-2 py-1 rounded">npm run seed</code> in the backend directory to add test data.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6 items-stretch">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} onShowClick={(movieId) => navigate(`/shows/${movieId}`)} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Movies;
