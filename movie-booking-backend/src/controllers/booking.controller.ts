import { Request, Response, NextFunction } from "express";
import redis from "../config/redis.js";
import prisma from "../config/prisma.js";
import { seatBlockKey } from "../utils/redisKeys.js";

const SEAT_BLOCK_TTL = 300;

interface CustomRequest extends Request {
  userId?: string;
}

export const getBlockedSeats = async (req: CustomRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { showId } = req.query;
    const userId = req.userId;

    if (!showId || typeof showId !== "string") {
      res.status(400).json({ error: "showId is required" });
      return;
    }

    const pattern = `seat_block:${showId}:*`;
    const keys = await redis.keys(pattern);

    const allBlockedSeats: string[] = [];
    const userBlockedSeats: string[] = [];
    
    for (const key of keys) {
      const seatLabel = key.split(":").pop();
      if (seatLabel) {
        allBlockedSeats.push(seatLabel);

        if (userId) {
          const value = await redis.get(key);
          if (value === userId) {
            userBlockedSeats.push(seatLabel);
          }
        }
      }
    }

    const userBlockedSeatsWithTTL: Array<{ seat: string; ttl: number }> = [];
    if (userId && userBlockedSeats.length > 0) {
      for (const seatLabel of userBlockedSeats) {
        const key = seatBlockKey(showId as string, seatLabel);
        const ttl = await redis.ttl(key);
        if (ttl > 0) {
          userBlockedSeatsWithTTL.push({ seat: seatLabel, ttl });
        }
      }
    }

    res.json({ 
      blockedSeats: allBlockedSeats,
      userBlockedSeats: userBlockedSeats,
      userBlockedSeatsWithTTL
    });
  } catch (error) {
    next(error);
  }
};

export const blockSeats = async (req: CustomRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { showId, seats } = req.body;
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!showId || !seats || !Array.isArray(seats) || seats.length === 0) {
      res.status(400).json({ error: "showId and seats array are required" });
      return;
    }

    const bookedSeats = await prisma.seat.findMany({
      where: {
        showId,
        label: { in: seats },
        status: "BOOKED",
      },
      select: {
        label: true,
      },
    });

    if (bookedSeats.length > 0) {
      const bookedLabels = bookedSeats.map((s) => s.label);
      res.status(409).json({
        error: `Seat${bookedLabels.length > 1 ? "s" : ""} ${bookedLabels.join(", ")} ${bookedLabels.length > 1 ? "are" : "is"} already booked`,
      });
      return;
    }

    const blockedKeys: string[] = [];

    for (const seatLabel of seats) {
      const key = seatBlockKey(showId, seatLabel);

      const result = await redis.set(key, userId, {
        NX: true,
        EX: SEAT_BLOCK_TTL,
      });

      if (result === "OK") {
        blockedKeys.push(key);
      } else {
        for (const blockedKey of blockedKeys) {
          await redis.del(blockedKey);
        }
        res.status(409).json({
          error: `Seat ${seatLabel} is already blocked or booked`,
        });
        return;
      }
    }

    res.json({
      message: "Seats blocked successfully",
      showId,
      seats,
      expiresIn: SEAT_BLOCK_TTL,
    });
  } catch (error) {
    next(error);
  }
};

export const confirmBooking = async (req: CustomRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { showId, seats } = req.body;
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!showId || !seats || !Array.isArray(seats) || seats.length === 0) {
      res.status(400).json({ error: "showId and seats array are required" });
      return;
    }

    const seatKeys = seats.map((seatLabel: string) => seatBlockKey(showId, seatLabel));
    const ownershipChecks = await Promise.all(
      seatKeys.map(async (key: string) => {
        const value = await redis.get(key);
        return { key, value };
      })
    );

    for (const { key, value } of ownershipChecks) {
      if (!value) {
        res.status(409).json({
          error: "Seat block has expired. Please block seats again.",
        });
        return;
      }
      if (value !== userId) {
        res.status(403).json({
          error: "You do not own the seat block. Please block seats again.",
        });
        return;
      }
    }

    const booking = await prisma.$transaction(async (tx) => {
      const seatsToBook = await tx.seat.findMany({
        where: {
          showId,
          label: { in: seats },
          status: "AVAILABLE",
        },
        select: {
          id: true,
          label: true,
          status: true,
        },
      });

      if (seatsToBook.length !== seats.length) {
        const bookedSeats = seats.filter(
          (seatLabel) => !seatsToBook.some((s) => s.label === seatLabel)
        );
        throw new Error(
          `Seat${bookedSeats.length > 1 ? "s" : ""} ${bookedSeats.join(", ")} ${bookedSeats.length > 1 ? "are" : "is"} already booked or unavailable.`
        );
      }

      const updateResult = await tx.seat.updateMany({
        where: {
          showId,
          label: { in: seats },
          status: "AVAILABLE",
        },
        data: {
          status: "BOOKED",
        },
      });

      if (updateResult.count !== seats.length) {
        throw new Error("One or more seats could not be booked. They may have been booked by another user.");
      }

      const newBooking = await tx.booking.create({
        data: {
          userId,
          showId,
          seats,
          status: "CONFIRMED",
        },
        include: {
          show: {
            include: {
              movie: true,
            },
          },
        },
      });

      return newBooking;
    });

    await Promise.all(seatKeys.map((key: string) => redis.del(key)));

    await redis.del("movies:all");

    res.json({
      message: "Booking confirmed successfully",
      booking: {
        id: booking.id,
        showId: booking.showId,
        seats: booking.seats,
        status: booking.status,
        createdAt: booking.createdAt,
        movie: booking.show.movie.name,
        showTime: booking.show.showTime,
      },
    });
  } catch (error) {
    next(error);
  }
};
