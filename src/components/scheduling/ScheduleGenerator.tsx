import React, { useState, useEffect } from "react";
import { apiService } from "../../services/api";
import { StudentGroup, ScheduleGenerationJobStatus } from "../../types";
import { Button } from "../shared/Button";
import { ErrorDisplay } from "../shared/ErrorDisplay";
import { LoadingSpinner } from "../shared/LoadingSpinner";

export const ScheduleGenerator: React.FC = () => {
  const [studentGroups, setStudentGroups] = useState<StudentGroup[]>([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [termNumber, setTermNumber] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<ScheduleGenerationJobStatus | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const loadStudentGroups = async () => {
      setLoadingGroups(true);
      try {
        const data = await apiService.getStudentGroups();
        setStudentGroups(data);
      } catch (err) {
        setError("Failed to load student groups");
        console.error(err);
      } finally {
        setLoadingGroups(false);
      }
    };
    loadStudentGroups();
  }, []);

  useEffect(() => {
    // Cleanup polling on unmount
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [pollingInterval]);

  const startPolling = (jobId: string | number) => {
    const interval = setInterval(async () => {
      try {
        const status = await apiService.getScheduleJobStatus(jobId);
        setJobStatus(status);

        if (status.status === "completed" || status.status === "failed") {
          clearInterval(interval);
          setPollingInterval(null);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to poll job status", err);
        clearInterval(interval);
        setPollingInterval(null);
        setLoading(false);
      }
    }, 2000); // Poll every 2 seconds

    setPollingInterval(interval);
  };

  const handleToggleGroup = (groupId: string) => {
    setSelectedGroupIds((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleGenerate = async () => {
    if (selectedGroupIds.length === 0) {
      setError("Please select at least one student group");
      return;
    }

    setLoading(true);
    setError(null);
    setJobStatus(null);

    try {
      const response = await apiService.generateSchedule({
        studentGroupIds: selectedGroupIds,
        termNumber,
      });

      setJobStatus({
        jobId: response.jobId,
        status: response.status as any,
      });

      startPolling(response.jobId);
    } catch (err: unknown) {
      const errorMessage =
        err && typeof err === "object" && "response" in err
          ? (err.response?.data as { message?: string | string[] })?.message ||
            "An error occurred"
          : "An unexpected error occurred";
      setError(
        Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage
      );
      setLoading(false);
    }
  };

  const handleReset = () => {
    setJobStatus(null);
    setSelectedGroupIds([]);
    setTermNumber(1);
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
  };

  if (loadingGroups) {
    return <LoadingSpinner />;
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1 style={{ marginBottom: "2rem" }}>Schedule Generator</h1>

      <ErrorDisplay error={error} onDismiss={() => setError(null)} />

      {!jobStatus ? (
        <div
          style={{
            backgroundColor: "white",
            padding: "2rem",
            borderRadius: "8px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            maxWidth: "600px",
          }}
        >
          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontWeight: "500",
              }}
            >
              Term Number *
            </label>
            <input
              type="number"
              value={termNumber}
              onChange={(e) => setTermNumber(parseInt(e.target.value) || 1)}
              min="1"
              style={{
                width: "100%",
                padding: "0.5rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
              }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontWeight: "500",
              }}
            >
              Select Student Groups *
            </label>
            <div
              style={{
                maxHeight: "300px",
                overflowY: "auto",
                border: "1px solid #ddd",
                borderRadius: "4px",
                padding: "0.5rem",
              }}
            >
              {studentGroups.length === 0 ? (
                <p style={{ color: "#666", fontSize: "0.875rem" }}>
                  No student groups available
                </p>
              ) : (
                studentGroups.map((group) => {
                  const isSelected = selectedGroupIds.includes(group.id);
                  return (
                    <div
                      key={group.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "0.5rem",
                        cursor: "pointer",
                        backgroundColor: isSelected ? "#e8f4f8" : "transparent",
                        borderRadius: "4px",
                        marginBottom: "0.25rem",
                      }}
                      onClick={() => handleToggleGroup(group.id)}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleGroup(group.id)}
                        style={{ marginRight: "0.5rem" }}
                      />
                      <span>
                        {group.major} - Entry Year: {group.entryYear}, Term: {group.termNumber} (Population: {group.population})
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <Button onClick={handleGenerate} disabled={loading || selectedGroupIds.length === 0}>
            {loading ? "Generating..." : "Generate Schedule"}
          </Button>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: "white",
            padding: "2rem",
            borderRadius: "8px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            maxWidth: "800px",
          }}
        >
          <h2 style={{ marginBottom: "1rem" }}>Schedule Generation Status</h2>

          <div style={{ marginBottom: "1rem" }}>
            <p>
              <strong>Job ID:</strong> {jobStatus.jobId}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <span
                style={{
                  color:
                    jobStatus.status === "completed"
                      ? "#27ae60"
                      : jobStatus.status === "failed"
                      ? "#e74c3c"
                      : "#f39c12",
                }}
              >
                {jobStatus.status}
              </span>
            </p>
            {jobStatus.progress !== undefined && (
              <div style={{ marginTop: "1rem" }}>
                <div
                  style={{
                    width: "100%",
                    height: "20px",
                    backgroundColor: "#ecf0f1",
                    borderRadius: "10px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${jobStatus.progress}%`,
                      height: "100%",
                      backgroundColor: "#3498db",
                      transition: "width 0.3s",
                    }}
                  />
                </div>
                <p style={{ marginTop: "0.5rem", fontSize: "0.875rem" }}>
                  Progress: {jobStatus.progress}%
                </p>
              </div>
            )}
            {jobStatus.error && (
              <div
                style={{
                  marginTop: "1rem",
                  padding: "1rem",
                  backgroundColor: "#fee",
                  border: "1px solid #e74c3c",
                  borderRadius: "4px",
                  color: "#e74c3c",
                }}
              >
                <strong>Error:</strong> {jobStatus.error}
              </div>
            )}
          </div>

          {jobStatus.status === "completed" && jobStatus.result && (
            <div
              style={{
                marginTop: "2rem",
                padding: "1rem",
                backgroundColor: "#f9f9f9",
                borderRadius: "4px",
              }}
            >
              <h3 style={{ marginBottom: "1rem" }}>Generation Results</h3>
              <p>
                <strong>Sections Created:</strong> {jobStatus.result.sections.length}
              </p>
              <p>
                <strong>Schedule Entries Created:</strong> {jobStatus.result.entries.length}
              </p>
              <p>
                <strong>Fitness Score:</strong> {jobStatus.result.fitness.toFixed(2)}
              </p>
              <div style={{ marginTop: "1rem" }}>
                <Button onClick={handleReset}>Generate New Schedule</Button>
              </div>
            </div>
          )}

          {jobStatus.status === "failed" && (
            <div style={{ marginTop: "1rem" }}>
              <Button onClick={handleReset}>Try Again</Button>
            </div>
          )}

          {(jobStatus.status === "pending" ||
            jobStatus.status === "active" ||
            jobStatus.status === "waiting") && (
            <div style={{ marginTop: "1rem" }}>
              <LoadingSpinner />
              <p style={{ marginTop: "1rem", color: "#666" }}>
                Schedule generation in progress. This may take a few minutes...
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
