import React, { useEffect, useState } from "react";
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  addDays, format, addMonths, subMonths,
  isSameMonth, isSameDay, parseISO
} from "date-fns";

function colorForId(id) {
  const colors = ["#f97316","#06b6d4","#7c3aed","#ef4444","#10b981","#f59e0b"];
  return colors[id % colors.length];
}

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetch("/events.json")
      .then(r => r.json())
      .then(data => setEvents(data))
      .catch(err => console.error("Failed to load events:", err));
  }, []);

  const evMap = {};
  events.forEach(ev => {
    const key = format(parseISO(ev.date), "yyyy-MM-dd");
    if (!evMap[key]) evMap[key] = [];
    evMap[key].push(ev);
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const rows = [];
  let day = startDate;
  while (day <= endDate) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(day);
      day = addDays(day, 1);
    }
    rows.push(week);
  }

  return (
    <div className="calendar">
      <div className="calendar-header">
        <div className="month-title">{format(currentMonth, "MMMM yyyy")}</div>
        <div className="controls">
          <button className="btn" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>◀ Prev</button>
          <button className="btn" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>Next ▶</button>
        </div>
      </div>

      <div className="weekdays">
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d =>
          <div key={d} className="weekday">{d}</div>
        )}
      </div>

      <div className="days">
        {rows.map((week, wi) =>
          week.map((d, i) => {
            const dateStr = format(d, "yyyy-MM-dd");
            const cellEvents = evMap[dateStr] || [];
            const isToday = isSameDay(d, new Date());
            const isCurrentMonth = isSameMonth(d, monthStart);
            return (
              <div key={`${wi}-${i}`} className={`day ${isToday ? "today" : ""} ${isCurrentMonth ? "" : "outside"}`}>
                <div className="date-number">{format(d, "d")}</div>
                <div className="events">
                  {cellEvents.slice(0,2).map(ev => (
                    <div className="event" key={ev.id}>
                      <div className="dot" style={{background: colorForId(ev.id)}}></div>
                      <div className="title">{ev.time} {ev.title}</div>
                    </div>
                  ))}
                  {cellEvents.length > 2 && <div className="more">+{cellEvents.length - 2} more</div>}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

