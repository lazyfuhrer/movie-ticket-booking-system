import React from "react";

interface Movie {
  id: string;
  name: string;
  posterUrl: string;
  description: string;
  shows: Array<{ id: string; showTime: string }>;
}

interface MovieCardProps {
  movie: Movie;
  onShowClick: (movieId: string) => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, onShowClick }) => {
  return (
    <div className="border rounded p-4 hover:shadow-lg transition-shadow h-full flex flex-col">
      <div className="w-full mb-4 flex-shrink-0" style={{ height: '500px', overflow: 'hidden' }}>
        <img 
          src={movie.posterUrl} 
          alt={movie.name} 
          className="rounded" 
          style={{ height: '500px', width: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>
      <h2 className="text-xl font-bold mb-2 flex-shrink-0">{movie.name}</h2>
      <p className="text-gray-600 mb-4 flex-grow line-clamp-3">{movie.description}</p>
      {movie.shows && movie.shows.length > 0 && (
        <button
          onClick={() => onShowClick(movie.id)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 w-full mt-auto flex-shrink-0"
        >
          View Shows
        </button>
      )}
    </div>
  );
};

export default MovieCard;
