import React, { useState, useEffect } from "react";
import {
  Professor,
  ProfessorType,
  Days,
  CreateProfessorDto,
  TimeSlot,
  Course,
} from "../../types";
import { apiService } from "../../services/api";
import { Modal } from "../shared/Modal";
import { Button } from "../shared/Button";
import { ErrorDisplay } from "../shared/ErrorDisplay";
import { validateUnitsRange, validateTimeSlot } from "../../utils/validation";

interface ProfessorFormProps {
  professor?: Professor | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ProfessorForm: React.FC<ProfessorFormProps> = ({
  professor,
  onClose,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<CreateProfessorDto>({
    name: "",
    type: ProfessorType.FacultyMember,
    minUnits: 6,
    maxUnits: 12,
    availableTimeSlots: [],
    preferredDays: [],
    teachableCourseIds: [],
  });
  const [newTimeSlot, setNewTimeSlot] = useState<TimeSlot>({
    day: Days.Monday,
    startTime: "08:00",
    endTime: "10:00",
  });
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const data = await apiService.getCourses();
        setCourses(data);
      } catch (err) {
        console.error("Failed to load courses", err);
      }
    };
    loadCourses();
  }, []);

  useEffect(() => {
    if (professor) {
      setFormData({
        name: professor.name,
        type: professor.type,
        minUnits: professor.minUnits,
        maxUnits: professor.maxUnits,
        availableTimeSlots: professor.availableTimeSlots,
        preferredDays: professor.preferredDays,
        teachableCourseIds: professor.teachableCourseIds || [],
      });
    }
  }, [professor]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (
      !validateUnitsRange(formData.minUnits, formData.maxUnits, formData.type)
    ) {
      errors.units = "Invalid units range";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddTimeSlot = () => {
    if (
      !validateTimeSlot(
        newTimeSlot.day,
        newTimeSlot.startTime,
        newTimeSlot.endTime
      )
    ) {
      setError("Invalid time slot");
      return;
    }
    setFormData({
      ...formData,
      availableTimeSlots: [...formData.availableTimeSlots, { ...newTimeSlot }],
    });
    setNewTimeSlot({ day: Days.Monday, startTime: "08:00", endTime: "10:00" });
  };

  const handleRemoveTimeSlot = (index: number) => {
    setFormData({
      ...formData,
      availableTimeSlots: formData.availableTimeSlots.filter(
        (_slot: TimeSlot, i: number) => i !== index
      ),
    });
  };

  const handleTogglePreferredDay = (day: Days) => {
    const isSelected = formData.preferredDays.includes(day);
    setFormData({
      ...formData,
      preferredDays: isSelected
        ? formData.preferredDays.filter((d: Days) => d !== day)
        : [...formData.preferredDays, day],
    });
  };

  const handleToggleTeachableCourse = (courseId: string) => {
    const currentIds = formData.teachableCourseIds || [];
    const isSelected = currentIds.includes(courseId);
    setFormData({
      ...formData,
      teachableCourseIds: isSelected
        ? currentIds.filter((id: string) => id !== courseId)
        : [...currentIds, courseId],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setError(null);

    try {
      const submitData = {
        ...formData,
        minUnits:
          formData.type === ProfessorType.Visiting ? null : formData.minUnits,
      };
      if (professor) {
        await apiService.updateProfessor(professor.id, submitData);
      } else {
        await apiService.createProfessor(submitData);
      }
      onSuccess();
    } catch (err: unknown) {
      const errorMessage =
        err && typeof err === "object" && "response" in err
          ? (err.response?.data as { message?: string | string[] })?.message ||
            "An error occurred"
          : "An unexpected error occurred";
      setError(
        Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={professor ? "Edit Professor" : "Create Professor"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : professor ? "Update" : "Create"}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <ErrorDisplay error={error} />

        <div style={{ marginBottom: "1rem" }}>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "500",
            }}
          >
            Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            style={{
              width: "100%",
              padding: "0.5rem",
              border: validationErrors.name
                ? "1px solid #e74c3c"
                : "1px solid #ddd",
              borderRadius: "4px",
            }}
          />
          {validationErrors.name && (
            <span style={{ color: "#e74c3c", fontSize: "0.875rem" }}>
              {validationErrors.name}
            </span>
          )}
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "500",
            }}
          >
            Type *
          </label>
          <select
            value={formData.type}
            onChange={(e) => {
              const newType = e.target.value as ProfessorType;
              setFormData({
                ...formData,
                type: newType,
                minUnits: newType === ProfessorType.Visiting ? null : 6,
              });
            }}
            style={{
              width: "100%",
              padding: "0.5rem",
              border: "1px solid #ddd",
              borderRadius: "4px",
            }}
          >
            {Object.values(ProfessorType).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          {formData.type === ProfessorType.FacultyMember && (
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontWeight: "500",
                }}
              >
                Min Units *
              </label>
              <input
                type="number"
                value={formData.minUnits || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    minUnits: parseInt(e.target.value) || null,
                  })
                }
                min="1"
                style={{
                  width: "100%",
                  padding: "0.5rem",
                  border: validationErrors.units
                    ? "1px solid #e74c3c"
                    : "1px solid #ddd",
                  borderRadius: "4px",
                }}
              />
            </div>
          )}
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontWeight: "500",
              }}
            >
              Max Units *
            </label>
            <input
              type="number"
              value={formData.maxUnits}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  maxUnits: parseInt(e.target.value) || 0,
                })
              }
              min="1"
              style={{
                width: "100%",
                padding: "0.5rem",
                border: validationErrors.units
                  ? "1px solid #e74c3c"
                  : "1px solid #ddd",
                borderRadius: "4px",
              }}
            />
          </div>
        </div>
        {validationErrors.units && (
          <span style={{ color: "#e74c3c", fontSize: "0.875rem" }}>
            {validationErrors.units}
          </span>
        )}

        <div style={{ marginBottom: "1rem" }}>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "500",
            }}
          >
            Preferred Days
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {Object.values(Days).map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => handleTogglePreferredDay(day)}
                style={{
                  padding: "0.5rem 1rem",
                  border: `1px solid ${
                    formData.preferredDays.includes(day) ? "#3498db" : "#ddd"
                  }`,
                  borderRadius: "4px",
                  backgroundColor: formData.preferredDays.includes(day)
                    ? "#3498db"
                    : "white",
                  color: formData.preferredDays.includes(day)
                    ? "white"
                    : "#333",
                  cursor: "pointer",
                }}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "500",
            }}
          >
            Teachable Courses
          </label>
          <div
            style={{
              maxHeight: "200px",
              overflowY: "auto",
              border: "1px solid #ddd",
              borderRadius: "4px",
              padding: "0.5rem",
            }}
          >
            {courses.length === 0 ? (
              <p style={{ color: "#666", fontSize: "0.875rem" }}>
                No courses available
              </p>
            ) : (
              courses.map((course) => {
                const isSelected =
                  (formData.teachableCourseIds || []).includes(course.id);
                return (
                  <div
                    key={course.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "0.5rem",
                      cursor: "pointer",
                      backgroundColor: isSelected ? "#e8f4f8" : "transparent",
                      borderRadius: "4px",
                      marginBottom: "0.25rem",
                    }}
                    onClick={() => handleToggleTeachableCourse(course.id)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleTeachableCourse(course.id)}
                      style={{ marginRight: "0.5rem" }}
                    />
                    <span>
                      {course.code} - {course.title}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div
          style={{
            marginBottom: "1rem",
            borderTop: "1px solid #eee",
            paddingTop: "1rem",
          }}
        >
          <h3 style={{ marginBottom: "0.5rem" }}>Available Time Slots</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr auto",
              gap: "0.5rem",
              marginBottom: "0.5rem",
            }}
          >
            <select
              value={newTimeSlot.day}
              onChange={(e) =>
                setNewTimeSlot({ ...newTimeSlot, day: e.target.value as Days })
              }
              style={{
                padding: "0.5rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
              }}
            >
              {Object.values(Days).map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
            <input
              type="time"
              value={newTimeSlot.startTime}
              onChange={(e) =>
                setNewTimeSlot({ ...newTimeSlot, startTime: e.target.value })
              }
              style={{
                padding: "0.5rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
              }}
            />
            <input
              type="time"
              value={newTimeSlot.endTime}
              onChange={(e) =>
                setNewTimeSlot({ ...newTimeSlot, endTime: e.target.value })
              }
              style={{
                padding: "0.5rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
              }}
            />
            <Button type="button" onClick={handleAddTimeSlot}>
              Add
            </Button>
          </div>
          {formData.availableTimeSlots.map((slot: TimeSlot, index: number) => (
            <div
              key={index}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.5rem",
                backgroundColor: "#f9f9f9",
                borderRadius: "4px",
                marginBottom: "0.5rem",
              }}
            >
              <span>
                {slot.day} {slot.startTime} - {slot.endTime}
              </span>
              <Button
                type="button"
                variant="danger"
                onClick={() => handleRemoveTimeSlot(index)}
                style={{ padding: "0.25rem 0.5rem", fontSize: "0.875rem" }}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      </form>
    </Modal>
  );
};
