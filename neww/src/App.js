import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import JobSeekerDashboard from "./pages/JobSeekerDashboard";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<AdminDashboard />} />
         <Route
          path="/jobseeker"
          element={<JobSeekerDashboard jobSeekerId={localStorage.getItem("userId")} />}
        />
        <Route path="/employer" element={<EmployerDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
