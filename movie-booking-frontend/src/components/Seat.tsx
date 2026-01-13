import React from "react";

interface SeatType {
  id: string;
  label: string;
  status: "AVAILABLE" | "BOOKED" | "BLOCKED";
}

interface SeatProps {
  seat: SeatType;
  isSelected: boolean;
  onSelect: (seat: SeatType) => void;
  canSelect: boolean;
  isUserBlocked?: boolean;
}

const Seat: React.FC<SeatProps> = ({ seat, isSelected, onSelect, canSelect, isUserBlocked = false }) => {
  const getSeatColor = (): string => {
    if (seat.status === "BOOKED") return "!bg-red-500";
    if (isUserBlocked) return "!bg-yellow-500";
    if (seat.status === "BLOCKED") return "!bg-yellow-500";
    if (isSelected) return "!bg-blue-500";
    return "!bg-green-500";
  };

  const getSeatText = (): string => {
    if (seat.status === "BOOKED") return "Booked";
    if (isUserBlocked) return "Blocked by you";
    if (seat.status === "BLOCKED") return "Blocked";
    if (isSelected) return "Selected";
    if (!canSelect) return "Not available for selection";
    return "Available";
  };

  const getBorderColor = (): string => {
    if (seat.status === "BOOKED") return "border-red-700";
    if (isUserBlocked) return "border-yellow-700";
    if (seat.status === "BLOCKED") return "border-yellow-700";
    if (isSelected) return "border-blue-700";
    return "border-green-700";
  };

  return (
    <button
      className={`${getSeatColor()} !text-white rounded-md w-12 h-12 flex items-center justify-center text-sm font-semibold border-4 ${getBorderColor()} shadow-md ${
        !canSelect ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:opacity-90 hover:scale-105 hover:shadow-lg transition-all"
      }`}
      style={{
        backgroundColor: seat.status === "BOOKED" 
          ? "#ef4444" 
          : isUserBlocked || seat.status === "BLOCKED"
          ? "#eab308"
          : isSelected
          ? "#3b82f6"
          : "#22c55e",
        borderColor: seat.status === "BOOKED" 
          ? "#b91c1c" 
          : isUserBlocked || seat.status === "BLOCKED"
          ? "#a16207"
          : isSelected
          ? "#1e40af"
          : "#15803d"
      }}
      onClick={() => canSelect && onSelect(seat)}
      disabled={!canSelect}
      title={getSeatText()}
    >
      {seat.label}
    </button>
  );
};

export default Seat;
