import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import SeatGrid from "../components/SeatGrid.js";
import api from "../api/api.js";
import { AxiosError } from "axios";

interface SeatType {
  id: string;
  label: string;
  status: "AVAILABLE" | "BOOKED" | "BLOCKED";
}

const Seats: React.FC = () => {
  const { showId } = useParams<{ showId: string }>();
  const navigate = useNavigate();
  const [seats, setSeats] = useState<SeatType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [blockedSeats, setBlockedSeats] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(300);
  const [isBlocking, setIsBlocking] = useState<boolean>(false);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);

  useEffect(() => {
    fetchSeats();
  }, [showId]);

  useEffect(() => {
    if (timeLeft > 0 && blockedSeats.length > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setBlockedSeats([]);
            setSelectedSeats([]);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeLeft, blockedSeats]);

  const fetchSeats = async (): Promise<void> => {
    if (!showId) return;
    
    try {
      setLoading(true);

      const response = await api.get("/movies");
      const movies = response.data;

      let foundSeats: SeatType[] = [];
      for (const movie of movies) {
        if (movie.shows) {
          const show = movie.shows.find((s: { id: string }) => s.id === showId);
          if (show && show.seats) {
            foundSeats = show.seats.map((seat: { id: string; label: string; status: string }) => {
              let seatStatus: "AVAILABLE" | "BOOKED" | "BLOCKED";
              if (seat.status === "BOOKED") {
                seatStatus = "BOOKED";
              } else if (seat.status === "BLOCKED") {
                seatStatus = "BLOCKED";
              } else {
                seatStatus = "AVAILABLE";
              }
              return {
                id: seat.id,
                label: seat.label,
                status: seatStatus,
              };
            });
            break;
          }
        }
      }
      
      try {
        const blockedResponse = await api.get(`/booking/blocked?showId=${showId}`);
        const allBlockedSeats: string[] = blockedResponse.data.blockedSeats || [];
        const userBlockedSeats: string[] = blockedResponse.data.userBlockedSeats || [];
        const userBlockedSeatsWithTTL: Array<{ seat: string; ttl: number }> = blockedResponse.data.userBlockedSeatsWithTTL || [];
        
        foundSeats = foundSeats.map((seat) => {
          if (seat.status === "BOOKED") {
            return seat;
          }
          if (allBlockedSeats.includes(seat.label) && seat.status === "AVAILABLE") {
            return { ...seat, status: "BLOCKED" as const };
          }
          return seat;
        });
        
        if (userBlockedSeats.length > 0) {
          if (userBlockedSeatsWithTTL.length > 0) {
            const minTTL = Math.min(...userBlockedSeatsWithTTL.map(item => item.ttl));
            if (minTTL > 0) {
              setBlockedSeats(userBlockedSeats);
              setTimeLeft(minTTL);
            } else {
              setBlockedSeats([]);
            }
          } else {
            setBlockedSeats(userBlockedSeats);
            setTimeLeft(300);
          }
        }
      } catch (blockedError) {}
      
      setSeats(foundSeats);
    } catch (error) {
      setSeats([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatSelect = (seat: SeatType): void => {
    if (blockedSeats.length > 0 && !blockedSeats.includes(seat.label)) {
      return;
    }

    if (seat.status === "BOOKED" || (seat.status === "BLOCKED" && !blockedSeats.includes(seat.label))) {
      return;
    }

    setSelectedSeats((prev) => {
      if (prev.includes(seat.label)) {
        return prev.filter((s) => s !== seat.label);
      } else {
        return [...prev, seat.label];
      }
    });
  };

  const handleBlockSeats = async (): Promise<void> => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat");
      return;
    }

    setIsBlocking(true);
    try {
      const response = await api.post("/booking/block", {
        showId,
        seats: selectedSeats,
      });

      if (response.data) {
        setBlockedSeats(selectedSeats);
        setSelectedSeats([]);
        setTimeLeft(300);
        alert("Seats blocked successfully! You have 5 minutes to confirm.");
      }
    } catch (error) {
      const axiosError = error as AxiosError<{ error: string }>;
      const errorMessage = axiosError.response?.data?.error || "Failed to block seats";
      alert(errorMessage);

      if (errorMessage.includes("already blocked") || errorMessage.includes("already booked")) {
        window.location.reload();
      }
    } finally {
      setIsBlocking(false);
    }
  };

  const handleConfirmBooking = async (): Promise<void> => {
    if (blockedSeats.length === 0) {
      alert("No seats blocked. Please block seats first.");
      return;
    }

    setIsConfirming(true);
    try {
      const response = await api.post("/booking/confirm", {
        showId,
        seats: blockedSeats,
      });

      if (response.data) {
        setSeats((prevSeats) =>
          prevSeats.map((seat) =>
            blockedSeats.includes(seat.label)
              ? { ...seat, status: "BOOKED" as const }
              : seat
          )
        );

        setBlockedSeats([]);
        setSelectedSeats([]);
        setTimeLeft(300);

        alert("Booking confirmed successfully!");

        await fetchSeats();
      }
    } catch (error) {
      const axiosError = error as AxiosError<{ error: string }>;
      const errorMessage = axiosError.response?.data?.error || "Failed to confirm booking";
      alert(errorMessage);

      if (errorMessage.includes("already booked") || errorMessage.includes("expired") || errorMessage.includes("block")) {
        window.location.reload();
      } else {
        setBlockedSeats([]);
        setSelectedSeats([]);
        setTimeLeft(300);
      }
    } finally {
      setIsConfirming(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-4">Select Seats</h1>
        <div className="text-center py-8">
          <p className="text-gray-600">Loading seats...</p>
        </div>
      </div>
    );
  }

  if (seats.length === 0) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-4">Select Seats</h1>
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">No seats available for this show.</p>
          <button
            onClick={() => navigate("/movies")}
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
          >
            Back to Movies
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Select Seats</h1>
      <p className="text-gray-600 mb-6">Click on available seats (green) to select them, then click "Block Seats" to reserve them for 5 minutes.</p>

      {blockedSeats.length > 0 && (
        <div className="mb-4 p-4 bg-yellow-100 border border-yellow-400 rounded">
          <p className="font-bold">Time remaining: {formatTime(timeLeft)}</p>
          <p className="text-sm">Blocked seats: {blockedSeats.join(", ")}</p>
        </div>
      )}

      <SeatGrid
        seats={seats}
        selectedSeats={selectedSeats}
        onSeatSelect={handleSeatSelect}
        blockedSeats={blockedSeats}
        hasBlockedSeats={blockedSeats.length > 0}
      />

      <div className="mt-6 flex flex-col items-center gap-4">
        {selectedSeats.length > 0 && blockedSeats.length === 0 && (
          <p className="text-sm text-gray-600">
            {selectedSeats.length} seat{selectedSeats.length > 1 ? "s" : ""} selected: {selectedSeats.join(", ")}
          </p>
        )}
        {blockedSeats.length === 0 ? (
          <button
            onClick={handleBlockSeats}
            disabled={selectedSeats.length === 0 || isBlocking}
            className="bg-blue-500 text-white px-8 py-3 rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-lg font-semibold transition-colors"
          >
            {isBlocking ? "Blocking..." : selectedSeats.length === 0 ? "Select seats first" : `Block ${selectedSeats.length} Seat${selectedSeats.length > 1 ? "s" : ""}`}
          </button>
        ) : (
          <button
            onClick={handleConfirmBooking}
            disabled={isConfirming || timeLeft === 0}
            className="bg-green-500 text-white px-8 py-3 rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-lg font-semibold transition-colors"
          >
            {isConfirming ? "Confirming..." : "Confirm Booking"}
          </button>
        )}
      </div>
    </div>
  );
};

export default Seats;
