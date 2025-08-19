import React, { useState, useEffect } from "react";
import axios from "axios";
import "./JobSeekerDashboard.css";

function JobSeekerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [applyingIds, setApplyingIds] = useState([]);
  const [error, setError] = useState(null);
  const [view, setView] = useState("available"); // "available" or "approved"

  const token = localStorage.getItem("token");
  const jobSeekerId = Number(localStorage.getItem("userId") || 0);

  const axiosConfig = {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  };

  // Fetch jobs and applications
  useEffect(() => {
    if (view === "available") {
      axios
        .get("http://localhost:8080/api/jobs", axiosConfig)
        .then((res) => setJobs(Array.isArray(res.data) ? res.data : []))
        .catch((err) => {
          console.error("Failed to fetch jobs:", err);
          setError("Unable to fetch jobs. Is your backend running?");
          setJobs([]);
        });

      if (jobSeekerId) {
        axios
          .get(`http://localhost:8080/api/applications/user/${jobSeekerId}`, axiosConfig)
          .then((res) => setApplications(Array.isArray(res.data) ? res.data : []))
          .catch((err) => {
            console.error("Failed to fetch applications:", err);
            setApplications([]);
          });
      }
    }
  }, [axiosConfig, jobSeekerId, token, view]);

  // Helper functions
  const findApplicationForJob = (jobId) => applications.find((a) => a.jobId === jobId);
  const getStatus = (jobId) => findApplicationForJob(jobId)?.status || null;

  const handleApply = async (jobId) => {
    if (!jobSeekerId) return alert("Please login first.");
    if (findApplicationForJob(jobId)) return alert("You already applied for this job.");

    setApplyingIds((prev) => [...prev, jobId]);

    try {
      const res = await axios.post(
        "http://localhost:8080/api/applications",
        {
          jobId,
          applicantId: jobSeekerId,
          resumeUrl: "",
        },
        axiosConfig
      );
      if (res?.data) setApplications((prev) => [...prev, res.data]);
    } catch (err) {
      console.error("Error applying for job:", err);
      alert("Failed to apply. Check console.");
    } finally {
      setApplyingIds((prev) => prev.filter((id) => id !== jobId));
    }
  };

  // Static approved job data
  const approvedJobs = [
    {
      id: 999,
      title: "Data Analyst",
      company: "Analytics Pro",
      location: "Austin, TX",
      type: "Part-time",
      salaryRange: "60,000–75,000",
      skills: "Python, Excel, PowerBI",
    },
  ];

  return (
    <div className="jobseeker-dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h3>Menu</h3>
        <button onClick={() => setView("available")} className={view === "available" ? "active" : ""}>
          Available Jobs
        </button>
        <button onClick={() => setView("approved")} className={view === "approved" ? "active" : ""}>
          Approved Jobs
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <h2>{view === "available" ? "Available Jobs" : "Approved Jobs"}</h2>

        {error && <p className="error">{error}</p>}

        {(view === "available" ? jobs : approvedJobs).length === 0 ? (
          <p>No jobs to display.</p>
        ) : (
          (view === "available" ? jobs : approvedJobs).map((job) => {
            const status = view === "available" ? getStatus(job.id) : "APPROVED";
            const isApplying = applyingIds.includes(job.id);
            const skillsText = Array.isArray(job.skills) ? job.skills.join(", ") : job.skills || "";

            return (
              <div key={job.id} className="job-card">
                <h3>{job.title}</h3>
                <p><strong>Company:</strong> {job.companyEntity?.name || job.company}</p>
                <p><strong>Location:</strong> {job.location}</p>
                <p><strong>Type:</strong> {job.type}</p>
                <p><strong>Salary:</strong> {job.salaryRange}</p>
                <p><strong>Skills:</strong> {skillsText}</p>

                {view === "available" && (
                  <button
                    onClick={() => handleApply(job.id)}
                    disabled={isApplying || status === "PENDING" || status === "APPROVED"}
                  >
                    {status === "PENDING"
                      ? "Pending"
                      : status === "APPROVED"
                      ? "Approved"
                      : isApplying
                      ? "Applying..."
                      : "Apply"}
                  </button>
                )}

                {status === "APPROVED" && <span className="approved">Approved</span>}
                {status === "REJECTED" && <span className="rejected">Rejected</span>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default JobSeekerDashboard;
