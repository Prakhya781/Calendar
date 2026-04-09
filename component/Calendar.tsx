"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import styles from "../styles/Calendar.module.css";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const holidays: { [key: string]: string } = {
  "Thu Jan 01 2026": "New Year's Day",
  "Mon Jan 26 2026": "Republic Day (India)",
  "Sat Feb 14 2026": "Valentine's Day",
  "Tue Mar 17 2026": "St. Patrick's Day",
  "Fri Mar 20 2026": "March Equinox",
  "Fri Apr 03 2026": "Good Friday",
  "Sun Apr 05 2026": "Easter Sunday",
  "Tue Apr 14 2026": "Ambedkar Jayanti",
  "Fri May 01 2026": "Labour Day",
  "Sun May 10 2026": "Mother's Day",
  "Sun Jun 21 2026": "Father's Day",
  "Sat Aug 15 2026": "Independence Day (India)",
  "Fri Oct 02 2026": "Gandhi Jayanti",
  "Fri Dec 25 2026": "Christmas Day",
  "Thu Dec 31 2026": "New Year's Eve",
};

const monthData: { [key: number]: { img: string; color: string; label: string } } = {
  0: { img: "https://images.unsplash.com/photo-1608889175123-8ee362201f81?q=80&w=1200", color: "#60a5fa", label: "Winter Bliss" },
  1: { img: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=1200", color: "#f87171", label: "Valentine Vibes" },
  2: { img: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?q=80&w=1200", color: "#facc15", label: "Spring Bloom" },
  3: { img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=1200", color: "#4ade80", label: "Fresh Growth" },
  4: { img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200", color: "#2dd4bf", label: "Summer Sun" },
  5: { img: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1200", color: "#38bdf8", label: "Lake Days" },
  6: { img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200", color: "#fb923c", label: "Mountain High" },
  7: { img: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?q=80&w=1200", color: "#fb7185", label: "Golden Hour" },
  8: { img: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200", color: "#a855f7", label: "Harvest Moon" },
  9: { img: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?q=80&w=1200", color: "#ea580c", label: "Autumn Leaves" },
  10: { img: "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?q=80&w=1200", color: "#94a3b8", label: "Cool Breeze" },
  11: { img: "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?q=80&w=1200", color: "#e2e8f0", label: "First Snow" },
};

export default function Calendar() {
  const [isMounted, setIsMounted] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const [notes, setNotes] = useState<{ [key: string]: string }>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("calendar_pro_notes");
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });

  useEffect(() => { setIsMounted(true); }, []);

  const today = new Date();
  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();
  const monthName = viewDate.toLocaleString("default", { month: "long" });
  const monthShort = viewDate.toLocaleString("default", { month: "short" });

  const rangeKey = useMemo(() => {
    return startDate && endDate ? `${startDate.toDateString()}-${endDate.toDateString()}` : null;
  }, [startDate, endDate]);

  const currentNote = (rangeKey && notes[rangeKey]) || "";

  const filteredNotes = useMemo(() => {
    return Object.entries(notes).filter(([key]) => 
      key.includes(monthShort) && key.includes(year.toString())
    );
  }, [notes, monthShort, year]);

  const daysArray = useMemo(() => {
    const totalDays = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const arr = [];
    for (let i = 0; i < firstDayIndex; i++) arr.push(null);
    for (let i = 1; i <= totalDays; i++) arr.push(i);
    return arr;
  }, [month, year]);

  const goToToday = () => {
    setViewDate(new Date());
    setStartDate(new Date());
    setEndDate(null);
  };

  const onMouseDown = (day: number) => {
    const clicked = new Date(year, month, day);
    setStartDate(clicked);
    setEndDate(null);
    setIsDragging(true);
  };

  const onMouseEnter = (day: number) => {
    if (isDragging && startDate) {
      const hovered = new Date(year, month, day);
      if (hovered > startDate) setEndDate(hovered);
    }
  };

  const onMouseUp = () => { setIsDragging(false); };

  const handleClearAllNotes = () => {
    if (confirm("Are you sure you want to delete ALL notes?")) {
      setNotes({});
      localStorage.removeItem("calendar_pro_notes");
    }
  };

  const handleExport = () => {
    alert("Pro Tip: To export, you can use html2canvas. For now, Ctrl+P works best!");
  };

  const handleNoteChange = (val: string) => {
    if (rangeKey) {
      const newNotes = { ...notes, [rangeKey]: val };
      setNotes(newNotes);
      localStorage.setItem("calendar_pro_notes", JSON.stringify(newNotes));
    }
  };

  if (!isMounted) return <div style={{ height: '100vh', background: '#020617' }} />;

  return (
    <div className={styles.mainWrapper} style={{ "--accent": monthData[month].color } as React.CSSProperties}>
      
      <div className={styles.floatingActions}>
        <button onClick={goToToday} className={styles.actionBtn}>📍 Today</button>
        <button onClick={handleExport} className={styles.actionBtn}>📥 Export</button>
      </div>

      <div className={styles.container} ref={calendarRef} onMouseUp={onMouseUp}>
        <div className={styles.imageSection}>
          <AnimatePresence mode="wait">
            <motion.div
              key={month}
              initial={{ rotateX: -90, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              exit={{ rotateX: 90, opacity: 0 }}
              transition={{ duration: 0.6 }}
              className={styles.imageContainer}
              style={{ transformOrigin: "top" }}
            >
              <Image src={monthData[month].img} alt={monthName} fill priority unoptimized sizes="100vw" />
              <div className={styles.overlay}>
                <span className={styles.seasonTag}>{monthData[month].label}</span>
                <h1>{monthName} {year}</h1>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={styles.calendarBody}>
          {/* LEFT COLUMN: Notes & Delete */}
          <div className={styles.leftCol}>
            <div className={styles.notesBox}>
              <h4>{startDate && endDate ? "📝 Range Notes" : "💡 Selection Tip"}</h4>
              <p className={styles.dateLabel}>
                {startDate && endDate ? `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}` : "Drag over dates to select."}
              </p>
              <textarea
                disabled={!endDate}
                value={currentNote}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder={endDate ? "Type your plans..." : "Click and drag dates on the right..."}
              />
              {/* Corrected Position: Delete button is now INSIDE notes box */}
              <button onClick={handleClearAllNotes} className={styles.clearBtn}>
                🗑️ Clear All Notes
              </button>
            </div>

            <div className={styles.monthOverview}>
              <h5>📌 {monthName} Activity</h5>
              <div className={styles.notesList}>
                {filteredNotes.length === 0 ? <p className={styles.emptyText}>No notes yet.</p> : 
                  filteredNotes.map(([key, value]) => (
                    <div key={key} className={styles.noteItem}>
                      <strong>{key.split('-')[0].split(' ').slice(1,3).join(' ')}:</strong> {value.substring(0, 25)}...
                    </div>
                  ))
                }
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Calendar Grid */}
          <div className={styles.rightCol}>
            <div className={styles.navControls}>
              <button onClick={() => setViewDate(new Date(year, month - 1))} className={styles.arrowBtn}>←</button>
              <h3 className={styles.monthTitle}>{monthName}</h3>
              <button onClick={() => setViewDate(new Date(year, month + 1))} className={styles.arrowBtn}>→</button>
            </div>

            <div className={styles.grid} onMouseLeave={() => setIsDragging(false)}>
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => <div key={d} className={styles.weekday}>{d}</div>)}
              
              {daysArray.map((day, i) => {
                if (!day) return <div key={`empty-${i}`} />;
                const dObj = new Date(year, month, day);
                const dateString = dObj.toDateString();
                const isToday = dateString === today.toDateString();
                const isStart = startDate?.toDateString() === dateString;
                const isEnd = endDate?.toDateString() === dateString;
                const inRange = startDate && endDate && dObj > startDate && dObj < endDate;
                const holidayName = holidays[dateString];
                const hasNote = Object.keys(notes).some(key => key.includes(dateString));

                return (
                  <motion.div
                    key={dateString}
                    onMouseDown={() => onMouseDown(day)}
                    onMouseEnter={() => onMouseEnter(day)}
                    className={`${styles.day} 
                      ${isToday ? styles.today : ""} 
                      ${isStart ? styles.activeStart : ""} 
                      ${isEnd ? styles.activeEnd : ""} 
                      ${inRange ? styles.inRange : ""}
                      ${holidayName ? styles.holiday : ""}`}
                  >
                    {day}
                    {isToday && <div className={styles.pulseRing} />}
                    {holidayName && <span className={styles.holidayMarker} title={holidayName} />}
                    {hasNote && <span className={styles.noteBadge}>🔖</span>}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}