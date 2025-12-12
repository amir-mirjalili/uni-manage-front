import React, { useEffect, useState } from "react";
import { apiService } from "../../services/api";
import {
  ScheduleEntry,
  Days,
  ClassSection,
  Course,
  Professor,
} from "../../types";
import { LoadingSpinner } from "../shared/LoadingSpinner";
import { ErrorDisplay } from "../shared/ErrorDisplay";

interface ScheduleCell {
  entry: ScheduleEntry;
  startMinutes: number;
  endMinutes: number;
  height: number;
  top: number;
}

const DAYS_ORDER: Days[] = [
  Days.Saturday,
  Days.Sunday,
  Days.Monday,
  Days.Tuesday,
  Days.Wednesday,
  Days.Thursday,
];

const TIME_SLOTS = Array.from({ length: 13 }, (_, i) => i + 8); // 8:00 to 20:00

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, "0")}:${mins
    .toString()
    .padStart(2, "0")}`;
}

export const WeeklySchedule: React.FC = () => {
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);
  const [sections, setSections] = useState<ClassSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterProfessor, setFilterProfessor] = useState<string>("");
  const [filterCourse, setFilterCourse] = useState<string>("");
  const [filterStudentGroup, setFilterStudentGroup] = useState<string>("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [entriesData, sectionsData] = await Promise.all([
        apiService.getScheduleEntries(),
        apiService.getClassSections(),
      ]);
      setEntries(entriesData);
      setSections(sectionsData);
    } catch (err) {
      setError("Failed to load schedule data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEntries = entries.filter((entry) => {
    if (filterProfessor && entry.professor?.id !== filterProfessor)
      return false;
    if (filterCourse && entry.course?.id !== filterCourse) return false;
    if (
      filterStudentGroup &&
      entry.section?.studentGroup?.id !== filterStudentGroup
    )
      return false;
    return true;
  });

  const getScheduleCells = (day: Days): ScheduleCell[] => {
    const dayEntries = filteredEntries.filter((e) => e.day === day);
    const cells: ScheduleCell[] = [];

    dayEntries.forEach((entry) => {
      const startMinutes = timeToMinutes(entry.startTime);
      const endMinutes = timeToMinutes(entry.endTime);
      const duration = endMinutes - startMinutes;
      const startHour = Math.floor(startMinutes / 60);
      const startMin = startMinutes % 60;
      const top = ((startHour - 8) * 60 + startMin) * 0.8; // 0.8px per minute
      const height = duration * 0.8;

      cells.push({
        entry,
        startMinutes,
        endMinutes,
        height,
        top,
      });
    });

    return cells.sort((a, b) => a.startMinutes - b.startMinutes);
  };

  const getCellColor = (entry: ScheduleEntry): string => {
    try {
      if (!entry) {
        return "#95a5a6"; // Default gray color
      }
      const colors = [
        "#3498db",
        "#2ecc71",
        "#e74c3c",
        "#f39c12",
        "#9b59b6",
        "#1abc9c",
        "#e67e22",
      ];
      // Use sectionId if available, otherwise fall back to section.id, then entry.id as last resort
      const sectionIdToUse = String(
        entry.sectionId || entry.section?.id || entry.id || "default"
      );
      const hash = sectionIdToUse
        .split("")
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return colors[hash % colors.length];
    } catch (error) {
      return "#95a5a6"; // Default gray color on error
    }
  };

  if (loading) return <LoadingSpinner />;

  const allProfessors = Array.from(
    new Set(entries.map((e) => e.professor).filter(Boolean))
  ) as Professor[];
  const allCourses = Array.from(
    new Set(entries.map((e) => e.course).filter(Boolean))
  ) as Course[];
  const allStudentGroups = Array.from(
    new Set(entries.map((e) => e.section?.studentGroup).filter(Boolean))
  ) as Array<NonNullable<ClassSection["studentGroup"]>>;

  return (
    <div style={{ padding: "2rem" }}>
      <h1 style={{ marginBottom: "2rem" }}>Weekly Schedule</h1>

      <ErrorDisplay error={error} onDismiss={() => setError(null)} />

      <div
        style={{
          display: "flex",
          gap: "1rem",
          marginBottom: "2rem",
          flexWrap: "wrap",
          padding: "1rem",
          backgroundColor: "#f9f9f9",
          borderRadius: "8px",
        }}
      >
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "500",
            }}
          >
            Filter by Professor:
          </label>
          <select
            value={filterProfessor}
            onChange={(e) => setFilterProfessor(e.target.value)}
            style={{
              padding: "0.5rem",
              border: "1px solid #ddd",
              borderRadius: "4px",
              minWidth: "200px",
            }}
          >
            <option value="">All Professors</option>
            {allProfessors.map((prof) => (
              <option key={prof.id} value={prof.id}>
                {prof.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "500",
            }}
          >
            Filter by Course:
          </label>
          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
            style={{
              padding: "0.5rem",
              border: "1px solid #ddd",
              borderRadius: "4px",
              minWidth: "200px",
            }}
          >
            <option value="">All Courses</option>
            {allCourses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "500",
            }}
          >
            Filter by Student Group:
          </label>
          <select
            value={filterStudentGroup}
            onChange={(e) => setFilterStudentGroup(e.target.value)}
            style={{
              padding: "0.5rem",
              border: "1px solid #ddd",
              borderRadius: "4px",
              minWidth: "200px",
            }}
          >
            <option value="">All Student Groups</option>
            {allStudentGroups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.major} - Term {group.termNumber}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button
            onClick={() => {
              setFilterProfessor("");
              setFilterCourse("");
              setFilterStudentGroup("");
            }}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#95a5a6",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "80px repeat(6, 1fr)",
            minWidth: "1200px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          {/* Time column header */}
          <div
            style={{
              padding: "1rem",
              backgroundColor: "#f5f5f5",
              borderRight: "1px solid #ddd",
              fontWeight: "bold",
            }}
          >
            Time
          </div>

          {/* Day headers */}
          {DAYS_ORDER.map((day) => (
            <div
              key={day}
              style={{
                padding: "1rem",
                backgroundColor: "#f5f5f5",
                borderRight: "1px solid #ddd",
                textAlign: "center",
                fontWeight: "bold",
              }}
            >
              {day}
            </div>
          ))}

          {/* Time slots */}
          {TIME_SLOTS.map((hour) => (
            <React.Fragment key={hour}>
              <div
                style={{
                  padding: "0.5rem",
                  backgroundColor: "#fafafa",
                  borderRight: "1px solid #ddd",
                  borderTop: "1px solid #ddd",
                  textAlign: "center",
                  fontSize: "0.875rem",
                }}
              >
                {hour.toString().padStart(2, "0")}:00
              </div>
              {DAYS_ORDER.map((day) => {
                const cells = getScheduleCells(day);
                const hourStart = hour * 60;
                const hourEnd = (hour + 1) * 60;
                const relevantCells = cells.filter(
                  (cell) =>
                    cell.startMinutes < hourEnd && cell.endMinutes > hourStart
                );

                return (
                  <div
                    key={`${day}-${hour}`}
                    style={{
                      position: "relative",
                      minHeight: "48px",
                      borderRight: "1px solid #ddd",
                      borderTop: "1px solid #ddd",
                      backgroundColor: "#fff",
                    }}
                  >
                    {relevantCells.map((cell, idx) => {
                      if (
                        cell.startMinutes >= hourEnd ||
                        cell.endMinutes <= hourStart
                      )
                        return null;

                      const displayTop = Math.max(
                        0,
                        cell.top - (hour - 8) * 48
                      );
                      const displayHeight = Math.min(
                        cell.height,
                        48 - displayTop,
                        cell.endMinutes -
                          hourStart -
                          (cell.startMinutes - hourStart)
                      );

                      return (
                        <div
                          key={`${cell.entry.id}-${idx}`}
                          style={{
                            position: "absolute",
                            top: `${displayTop}px`,
                            left: "2px",
                            right: "2px",
                            height: `${displayHeight}px`,
                            backgroundColor: getCellColor(cell.entry),
                            color: "white",
                            padding: "0.25rem",
                            borderRadius: "4px",
                            fontSize: "0.75rem",
                            overflow: "hidden",
                            cursor: "pointer",
                            zIndex: 1,
                          }}
                          title={`${cell.entry.course?.code || "N/A"} - ${
                            cell.entry.startTime
                          } to ${cell.entry.endTime}${
                            cell.entry.room ? ` (${cell.entry.room})` : ""
                          }`}
                        >
                          <div style={{ fontWeight: "bold" }}>
                            {cell.entry.section?.course?.code || "N/A"}
                          </div>
                          <div style={{ fontSize: "0.7rem" }}>
                            {cell.entry.section?.professor?.name ||
                              "Unassigned"}
                          </div>
                          <div style={{ fontSize: "0.7rem" }}>
                            {cell.entry.startTime} - {cell.entry.endTime}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {filteredEntries.length === 0 && (
        <p style={{ textAlign: "center", marginTop: "2rem", color: "#666" }}>
          No schedule entries found.{" "}
          {entries.length === 0
            ? "Create schedule entries to see them here."
            : "Try adjusting your filters."}
        </p>
      )}
    </div>
  );
};
