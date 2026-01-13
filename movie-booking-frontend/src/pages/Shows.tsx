import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api.js";

interface Show {
  id: string;
  showTime: string;
  seats?: Array<{ id: string; label: string; status: string }>;
}

interface Movie {
  id: string;
  name: string;
  shows: Show[];
}

const Shows: React.FC = () => {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();
  const [shows, setShows] = useState<Show[]>([]);
  const [movieName, setMovieName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (movieId) {
      fetchShows();
    }
  }, [movieId]);

  const fetchShows = async (): Promise<void> => {
    try {
      const response = await api.get("/movies");
      const movies: Movie[] = response.data;
      const movie = movies.find((m: Movie) => m.id === movieId);
      if (movie) {
        setMovieName(movie.name);
        setShows(movie.shows || []);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const formatShowTime = (showTime: string): string => {
    const date = new Date(showTime);
    const dateStr = date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const timeStr = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${dateStr} at ${timeStr}`;
  };

  const getAvailableSeatsCount = (show: Show): number => {
    if (!show.seats) return 0;
    return show.seats.filter((seat) => seat.status === "AVAILABLE").length;
  };

  if (loading) {
    return <div className="container mx-auto p-4">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-2">Select Show Time</h1>
      {movieName && (
        <p className="text-xl text-gray-600 mb-6">Movie: <span className="font-semibold">{movieName}</span></p>
      )}
      
      {shows.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">No shows available for this movie.</p>
          <button
            onClick={() => navigate("/movies")}
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
          >
            Back to Movies
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {shows.map((show) => {
            const availableSeats = getAvailableSeatsCount(show);
            return (
              <div
                key={show.id}
                className="p-6 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all bg-white"
                onClick={() => navigate(`/seats/${show.id}`)}
              >
                <div className="mb-3">
                  <p className="text-sm text-gray-500 mb-1">Show Time</p>
                  <p className="text-lg font-bold text-gray-800">{formatShowTime(show.showTime)}</p>
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-sm text-gray-600">Available Seats</p>
                    <p className="text-xl font-semibold text-green-600">{availableSeats}</p>
                  </div>
                  <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors">
                    Select
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Shows;
