"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type CalendarBooking = {
  id: string;
  name: string;
  phone: string;
  occasion: string | null;
  preferred_date: string;
  package_name_snapshot: string | null;
  location: string | null;
};
type BlockedDate = { date: string; reason: string | null };
const pad = (value: number) => String(value).padStart(2, "0");
const keyFor = (year: number, month: number, day: number) =>
  `${year}-${pad(month + 1)}-${pad(day)}`;

export function AvailabilityCalendar({
  bookings,
  blockedDates,
}: {
  bookings: CalendarBooking[];
  blockedDates: BlockedDate[];
}) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  const offset = new Date(year, month, 1).getDay();
  const selectedBookings = useMemo(
    () => bookings.filter((booking) => booking.preferred_date === selectedDate),
    [bookings, selectedDate],
  );
  const selectedBlock = blockedDates.find(
    (entry) => entry.date === selectedDate,
  );

  function shiftMonth(delta: number) {
    setVisibleMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + delta, 1),
    );
  }

  return (
    <section
      className="availability-calendar"
      aria-label="Booking availability calendar"
    >
      <header>
        <div>
          <span className="eyebrow">DATES AT A GLANCE</span>
          <h2>
            {visibleMonth.toLocaleDateString("en", {
              month: "long",
              year: "numeric",
            })}
          </h2>
        </div>
        <nav aria-label="Calendar month">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight />
          </button>
        </nav>
      </header>
      <div
        className="calendar-grid"
        role="grid"
        aria-label={visibleMonth.toLocaleDateString("en", {
          month: "long",
          year: "numeric",
        })}
      >
        {(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const).map(
          (day) => (
            <span className="calendar-weekday" key={day} role="columnheader">
              {day}
            </span>
          ),
        )}
        {Array.from({ length: offset }, (_, index) => (
          <span
            className="calendar-empty"
            key={`empty-${index}`}
            aria-hidden="true"
          />
        ))}
        {Array.from({ length: days }, (_, index) => {
          const date = keyFor(year, month, index + 1);
          const isBlocked = blockedDates.some((entry) => entry.date === date);
          const count = bookings.filter(
            (booking) => booking.preferred_date === date,
          ).length;
          return (
            <button
              type="button"
              key={date}
              aria-pressed={selectedDate === date}
              className={`calendar-day ${isBlocked ? "blocked" : ""} ${count ? "booked" : ""} ${selectedDate === date ? "selected" : ""}`}
              onClick={() => setSelectedDate(date)}
            >
              <span>{index + 1}</span>
              {isBlocked && <i aria-label="Blocked" />}
              {count > 0 && (
                <small>
                  {count} booking{count > 1 ? "s" : ""}
                </small>
              )}
            </button>
          );
        })}
      </div>
      <div className="calendar-legend">
        <span>
          <i className="blocked-dot" /> Blocked
        </span>
        <span>
          <i className="booking-dot" /> Confirmed booking
        </span>
      </div>
      <div className="calendar-details">
        <h3>
          {new Date(`${selectedDate}T12:00:00`).toLocaleDateString("en", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </h3>
        {selectedBlock && (
          <p className="calendar-block-note">
            Unavailable
            {selectedBlock.reason ? ` / ${selectedBlock.reason}` : ""}
          </p>
        )}
        {selectedBookings.length ? (
          selectedBookings.map((booking) => (
            <article key={booking.id}>
              <b>{booking.name}</b>
              <a href={`tel:${booking.phone}`}>{booking.phone}</a>
              <span>
                {[
                  booking.occasion,
                  booking.package_name_snapshot,
                  booking.location,
                ]
                  .filter(Boolean)
                  .join(" / ") || "Confirmed appointment"}
              </span>
            </article>
          ))
        ) : !selectedBlock ? (
          <p>No confirmed bookings for this date.</p>
        ) : null}
      </div>
    </section>
  );
}
