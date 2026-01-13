import React from "react";
import Seat from "./Seat.js";

interface SeatType {
  id: string;
  label: string;
  status: "AVAILABLE" | "BOOKED" | "BLOCKED";
}

interface SeatGridProps {
  seats: SeatType[];
  selectedSeats: string[];
  onSeatSelect: (seat: SeatType) => void;
  blockedSeats?: string[];
  hasBlockedSeats?: boolean;
}

const SeatGrid: React.FC<SeatGridProps> = ({ seats, selectedSeats, onSeatSelect, blockedSeats = [], hasBlockedSeats = false }) => {
  const isSeatSelected = (seatLabel: string): boolean => {
    if (blockedSeats.includes(seatLabel)) {
      return false;
    }
    return selectedSeats.includes(seatLabel);
  };

  const isUserBlockedSeat = (seatLabel: string): boolean => {
    return blockedSeats.includes(seatLabel);
  };

  const isSeatSelectable = (seat: SeatType): boolean => {
    if (hasBlockedSeats && !blockedSeats.includes(seat.label)) {
      return false;
    }
    if (seat.status === "BOOKED") {
      return false;
    }
    if (seat.status === "BLOCKED" && !blockedSeats.includes(seat.label)) {
      return false;
    }
    return true;
  };

  const organizeSeatsIntoGrid = (): (SeatType | null)[][] => {
    const grid: (SeatType | null)[][] = [];
    const rows = 5;
    const cols = 5;

    for (let i = 0; i < rows; i++) {
      grid[i] = [];
      for (let j = 0; j < cols; j++) {
        grid[i][j] = null;
      }
    }
    
    seats.forEach((seat) => {
      const match = seat.label.match(/^([A-Z])(\d+)$/);
      if (match) {
        const rowLetter = match[1];
        const colNum = parseInt(match[2]) - 1;

        const rowIndex = rowLetter.charCodeAt(0) - 65;

        if (rowIndex < rows && colNum < cols) {
          grid[rowIndex][colNum] = seat;
        }
      }
    });
    
    return grid;
  };

  const seatGrid = organizeSeatsIntoGrid();

  return (
    <div className="p-4">
      <div className="mb-6 flex gap-8 justify-center flex-wrap bg-gray-100 p-5 rounded-lg border-2 border-gray-300">
        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded shadow-sm">
          <div className="w-10 h-10 bg-green-500 rounded border-4 border-green-700 shadow-sm" style={{ backgroundColor: "#22c55e", borderColor: "#15803d" }}></div>
          <span className="font-semibold text-gray-800 text-base">Available</span>
        </div>
        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded shadow-sm">
          <div className="w-10 h-10 bg-yellow-500 rounded border-4 border-yellow-700 shadow-sm" style={{ backgroundColor: "#eab308", borderColor: "#a16207" }}></div>
          <span className="font-semibold text-gray-800 text-base">Blocked</span>
        </div>
        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded shadow-sm">
          <div className="w-10 h-10 bg-red-500 rounded border-4 border-red-700 shadow-sm" style={{ backgroundColor: "#ef4444", borderColor: "#b91c1c" }}></div>
          <span className="font-semibold text-gray-800 text-base">Booked</span>
        </div>
        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded shadow-sm">
          <div className="w-10 h-10 bg-blue-500 rounded border-4 border-blue-700 shadow-sm" style={{ backgroundColor: "#3b82f6", borderColor: "#1e40af" }}></div>
          <span className="font-semibold text-gray-800 text-base">Selected</span>
        </div>
      </div>

      <div className="mb-4 text-center">
        <div className="inline-block bg-gray-300 text-gray-700 px-8 py-2 rounded-t-lg">
          <span className="font-semibold">SCREEN</span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        {seatGrid.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-3">
            {row.map((seat, colIndex) => (
              <div key={`${rowIndex}-${colIndex}`} className="w-12 h-12 flex items-center justify-center">
                {seat ? (
                  <Seat
                    seat={seat}
                    isSelected={isSeatSelected(seat.label)}
                    onSelect={onSeatSelect}
                    canSelect={isSeatSelectable(seat)}
                    isUserBlocked={isUserBlockedSeat(seat.label)}
                  />
                ) : (
                  <div className="w-12 h-12 border-2 border-gray-200 rounded-md bg-gray-50"></div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SeatGrid;
