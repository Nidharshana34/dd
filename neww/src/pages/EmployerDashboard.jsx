import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./employerDashboard.css";

function EmployerDashboard() {
  const [activeTab, setActiveTab] = useState("postJob");
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [jobForm, setJobForm] = useState({
    title: "",
    location: "",
    type: "",
    description: "",
    skills: "",
    salaryRange: "",
    applicationDeadline: "",
  });

  const token = localStorage.getItem("token"); // JWT token
  const employerId = Number(localStorage.getItem("userId") || 1);

  const axiosConfig = {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  };

  // Fetch jobs from backend
  const fetchJobs = useCallback(() => {
    axios
      .get("http://localhost:8080/api/jobs", axiosConfig)
      .then((res) => setJobs(res.data))
      .catch((err) => console.error("Could not fetch jobs:", err));
  }, [axiosConfig]);

  // Fetch pending applications for this employer
  const fetchApplications = useCallback(() => {
    axios
      .get(`http://localhost:8080/api/applications/employer/${employerId}`, axiosConfig)
      .then((res) => setApplications(res.data))
      .catch((err) => console.error("Failed to fetch applications:", err));
  }, [axiosConfig, employerId]);

  // Load jobs when "viewJobs" tab is active
  useEffect(() => {
    if (activeTab === "viewJobs") fetchJobs();
  }, [activeTab, fetchJobs]);

  // Load applications when "verifyApplications" tab is active
  useEffect(() => {
    if (activeTab === "verifyApplications") fetchApplications();
  }, [activeTab, fetchApplications]);

  // Post Job
  const handlePostJob = async (e) => {
    e.preventDefault();
    const companyId = 1;

    const newJob = {
      title: jobForm.title,
      description: jobForm.description,
      location: jobForm.location,
      type: jobForm.type,
      postedDate: new Date().toISOString().split("T")[0],
      salaryRange: jobForm.salaryRange,
      applicationDeadline: jobForm.applicationDeadline,
      skills: jobForm.skills ? jobForm.skills.split(",").map((s) => s.trim()) : [],
      employer: { id: employerId },
      companyEntity: { id: companyId },
    };

    try {
      await axios.post("http://localhost:8080/api/jobs", newJob, axiosConfig);
      alert("Job posted successfully!");
      setJobForm({
        title: "",
        location: "",
        type: "",
        description: "",
        skills: "",
        salaryRange: "",
        applicationDeadline: "",
      });
      setActiveTab("viewJobs");
      fetchJobs();
    } catch (err) {
      console.error(err.response || err);
      alert("Error posting job. Check console for details.");
    }
  };

  // Approve / Reject application
  const handleDecision = async (appId, decision) => {
    try {
      const res = await axios.put(
        `http://localhost:8080/api/applications/${appId}/status`, // FIXED URL
        { status: decision.toUpperCase() },
        axiosConfig
      );

      const updatedApp = res.data;
      if (updatedApp) {
        setApplications(applications.map((a) => (a.id === appId ? updatedApp : a)));
      } else {
        fetchApplications();
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update application status. Check console.");
    }
  };

  return (
    <div className="employer-dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Employer Panel</h2>
        <ul>
          <li className={activeTab === "postJob" ? "active" : ""} onClick={() => setActiveTab("postJob")}>
            📌 Post Job
          </li>
          <li className={activeTab === "viewJobs" ? "active" : ""} onClick={() => setActiveTab("viewJobs")}>
            📂 View Jobs
          </li>
          <li className={activeTab === "verifyApplications" ? "active" : ""} onClick={() => setActiveTab("verifyApplications")}>
            ✅ Verify Applications
          </li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="content">
        {/* Post Job Tab */}
        {activeTab === "postJob" && (
          <div className="tab-content">
            <h2>Post a New Job</h2>
            <form onSubmit={handlePostJob} className="job-form">
              <input type="text" placeholder="Job Title" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} required />
              <input type="text" placeholder="Location" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} required />
              <input type="text" placeholder="Job Type (Full-time/Part-time)" value={jobForm.type} onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })} required />
              <textarea placeholder="Job Description" value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} required />
              <input type="text" placeholder="Skills (comma separated)" value={jobForm.skills} onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })} />
              <input type="text" placeholder="Salary Range" value={jobForm.salaryRange} onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })} />
              <input type="date" placeholder="Application Deadline" value={jobForm.applicationDeadline} onChange={(e) => setJobForm({ ...jobForm, applicationDeadline: e.target.value })} />
              <button type="submit">Post Job</button>
            </form>
          </div>
        )}

        {/* View Jobs Tab */}
        {activeTab === "viewJobs" && (
          <div className="tab-content">
            <h2>My Posted Jobs</h2>
            {jobs.length === 0 ? (
              <p>No jobs posted yet.</p>
            ) : (
              <ul className="job-list">
                {jobs.map((job) => (
                  <li key={job.id}>
                    <h3>{job.title || "No Title"}</h3>
                    <p>{job.description || "No Description"}</p>
                    <small>{job.location || "Unknown"} | {job.type || "N/A"} | {job.companyEntity?.name || "No Company"}</small>
                    {job.skills && job.skills.length > 0 && <p><b>Skills:</b> {job.skills.join(", ")}</p>}
                    <p><b>Salary:</b> {job.salaryRange || "N/A"} | <b>Deadline:</b> {job.applicationDeadline || "N/A"}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Verify Applications Tab */}
        {activeTab === "verifyApplications" && (
          <div className="tab-content">
            <h2>Verify Job Applications</h2>
            {applications.length === 0 ? (
              <p>No pending applications</p>
            ) : (
              <ul className="application-list">
                {applications.map((app) => (
                  <li key={app.id}>
                    <p>
                      <b>{app.applicantName}</b> applied for {app.jobTitle}
                    </p>
                    <div>
                      <button
                        className="accept"
                        onClick={() => handleDecision(app.id, "APPROVED")}
                        disabled={app.status === "APPROVED" || app.status === "REJECTED"}
                      >
                        Accept
                      </button>
                      <button
                        className="reject"
                        onClick={() => handleDecision(app.id, "REJECTED")}
                        disabled={app.status === "APPROVED" || app.status === "REJECTED"}
                      >
                        Reject
                      </button>
                      {app.status && <span className="status">{app.status}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default EmployerDashboard;
