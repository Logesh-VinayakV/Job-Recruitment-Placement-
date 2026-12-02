import { useEffect, useMemo, useState } from "react";
import api from "./services/api";

const emptyForm = { name: "", email: "", password: "", phone: "", role: "STUDENT" };

function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("placementUser")); } catch { return null; }
  });
  const [tab, setTab] = useState("jobs");
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState(emptyForm);
  const [jobForm, setJobForm] = useState({
    title: "", description: "", location: "Chennai", jobType: "Full-time",
    salaryRange: "", requiredSkills: "", experience: "Fresher", active: true
  });
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const isCompany = user?.role === "COMPANY";
  const isStudent = user?.role === "STUDENT";

  async function loadJobs() {
    try { const { data } = await api.get("/jobs"); setJobs(data); }
    catch { setMessage("Could not load jobs. Check that the backend and MySQL are running."); }
  }

  async function loadApplications() {
    if (!user) return;
    try {
      const url = isCompany
        ? `/jobs/company/${user.id}`
        : `/applications/student/${user.id}`;
      const { data } = isCompany
        ? await api.get(url)
        : await api.get(url);
      setApplications(data);
    } catch { setMessage("Could not load your records."); }
  }

  useEffect(() => { loadJobs(); }, []);
  useEffect(() => { loadApplications(); }, [user]);

  const filteredJobs = useMemo(() => jobs.filter(job => {
    const haystack = `${job.title} ${job.companyName} ${job.location} ${job.requiredSkills}`.toLowerCase();
    return haystack.includes(search.toLowerCase());
  }), [jobs, search]);

  function updateAuth(event) {
    setAuthForm({ ...authForm, [event.target.name]: event.target.value });
  }

  async function submitAuth(event) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const endpoint = authMode === "register" ? "/auth/register" : "/auth/login";
      const payload = authMode === "register" ? authForm : {
        email: authForm.email, password: authForm.password
      };
      const { data } = await api.post(endpoint, payload);
      setUser(data);
      localStorage.setItem("placementUser", JSON.stringify(data));
      setTab("jobs");
      setMessage(authMode === "register" ? "Account created successfully." : "Login successful.");
      setAuthForm(emptyForm);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to complete request. Check your details and backend.");
    } finally { setBusy(false); }
  }

  function logout() {
    localStorage.removeItem("placementUser");
    setUser(null); setApplications([]); setTab("jobs");
    setMessage("You have logged out.");
  }

  async function apply(jobId) {
    if (!user) { setMessage("Please log in as a student to apply."); return; }
    if (!isStudent) { setMessage("Only student accounts can apply for jobs."); return; }
    const resumeUrl = window.prompt("Enter your resume URL (Google Drive or portfolio link):", "");
    if (resumeUrl === null) return;
    try {
      await api.post(`/applications/job/${jobId}`, { studentId: user.id, resumeUrl });
      setMessage("Application submitted successfully.");
      loadApplications();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not submit application.");
    }
  }

  async function postJob(event) {
    event.preventDefault();
    try {
      await api.post(`/jobs?companyId=${user.id}`, jobForm);
      setMessage("Job posted successfully.");
      setJobForm({ title: "", description: "", location: "Chennai", jobType: "Full-time", salaryRange: "", requiredSkills: "", experience: "Fresher", active: true });
      await loadJobs(); await loadApplications();
      setTab("myjobs");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not post job.");
    }
  }

  async function updateStatus(applicationId, status) {
    try {
      await api.patch(`/applications/${applicationId}/status?companyId=${user.id}`, { status });
      setMessage("Application status updated.");
      loadApplications();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update application status.");
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setTab("jobs")}><span className="brand-mark">CC</span><span>CareerConnect<small>PLACEMENT PORTAL</small></span></a>
        <nav>
          <button className={tab === "jobs" ? "nav-link active" : "nav-link"} onClick={() => setTab("jobs")}>Find Jobs</button>
          {user && <button className={tab === "applications" ? "nav-link active" : "nav-link"} onClick={() => setTab("applications")}>{isCompany ? "Applications" : "My Applications"}</button>}
          {isCompany && <button className={tab === "post" ? "nav-link active" : "nav-link"} onClick={() => setTab("post")}>Post a Job</button>}
          {isCompany && <button className={tab === "myjobs" ? "nav-link active" : "nav-link"} onClick={() => setTab("myjobs")}>My Jobs</button>}
        </nav>
        <div className="account-area">
          {user ? <><span className="welcome">Hi, {user.name}</span><button className="button button-outline small" onClick={logout}>Logout</button></> :
            <><button className="button button-outline small" onClick={() => { setAuthMode("login"); setTab("auth"); }}>Log in</button><button className="button button-primary small" onClick={() => { setAuthMode("register"); setTab("auth"); }}>Sign up</button></>}
        </div>
      </header>

      <main>
        {message && <div className="notice"><span>{message}</span><button onClick={() => setMessage("")}>×</button></div>}

        {tab === "auth" && (
          <section className="auth-layout">
            <div className="auth-intro"><span className="eyebrow">YOUR NEXT OPPORTUNITY STARTS HERE</span><h1>Build your future with the right opportunity.</h1><p>Connect students, recruiters and career opportunities through one simple placement platform.</p><div className="auth-points"><span>✓ Discover relevant jobs</span><span>✓ Track applications</span><span>✓ Recruit emerging talent</span></div></div>
            <form className="panel auth-card" onSubmit={submitAuth}>
              <h2>{authMode === "login" ? "Welcome back" : "Create your account"}</h2>
              <p className="muted">{authMode === "login" ? "Log in to continue to CareerConnect." : "Register as a student or company."}</p>
              {authMode === "register" && <><label>Full name<input name="name" value={authForm.name} onChange={updateAuth} required placeholder="Your name" /></label><label>Phone<input name="phone" value={authForm.phone} onChange={updateAuth} placeholder="Phone number" /></label><label>Account type<select name="role" value={authForm.role} onChange={updateAuth}><option value="STUDENT">Student</option><option value="COMPANY">Company</option></select></label></>}
              <label>Email address<input type="email" name="email" value={authForm.email} onChange={updateAuth} required placeholder="name@example.com" /></label>
              <label>Password<input type="password" name="password" value={authForm.password} onChange={updateAuth} required minLength="6" placeholder="Enter password" /></label>
              <button className="button button-primary full" disabled={busy}>{busy ? "Please wait..." : authMode === "login" ? "Log in" : "Create account"}</button>
              <p className="switch-auth">{authMode === "login" ? "New to CareerConnect?" : "Already have an account?"} <button type="button" onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>{authMode === "login" ? "Create an account" : "Log in"}</button></p>
            </form>
          </section>
        )}

        {tab === "jobs" && <>
          <section className="hero"><div className="hero-content"><span className="eyebrow">CAREERCONNECT PLACEMENT PLATFORM</span><h1>Find work that<br/><em>moves you forward.</em></h1><p>Explore opportunities, connect with companies and take the next step in your career.</p><div className="searchbar"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search job title, company, skill or location"/><button className="button button-primary" onClick={loadJobs}>Search jobs</button></div><div className="hero-stats"><div><strong>{jobs.length}</strong><span>Active opportunities</span></div><div><strong>3</strong><span>Account types</span></div><div><strong>1</strong><span>Career destination</span></div></div></div><div className="hero-art"><div className="art-card card-one"><span className="art-icon">↗</span><b>New opportunity</b><small>Make your next move count.</small></div><div className="art-card card-two"><span className="avatar">JD</span><div><b>Career growth</b><small>One application at a time</small></div><span className="check">✓</span></div><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div></div></section>
          <section className="section"><div className="section-heading"><div><span className="eyebrow">OPPORTUNITIES</span><h2>Latest job openings</h2><p className="muted">Explore roles shared by hiring companies.</p></div><span className="result-count">{filteredJobs.length} jobs found</span></div>
            <div className="job-grid">{filteredJobs.map(job => <article className="panel job-card" key={job.id}><div className="job-top"><div className="company-logo">{(job.companyName || "C").slice(0,1).toUpperCase()}</div><span className={job.active ? "status status-open" : "status"}>{job.active ? "Open" : "Closed"}</span></div><h3>{job.title}</h3><p className="company-name">{job.companyName || "Hiring company"}</p><div className="job-meta"><span>⌖ {job.location || "Not specified"}</span><span>◷ {job.jobType || "Full-time"}</span></div><p className="job-description">{job.description}</p><div className="skills">{(job.requiredSkills || "Skills not specified").split(",").slice(0,4).map(skill => <span key={skill}>{skill.trim()}</span>)}</div><div className="job-footer"><span>{job.salaryRange || "Salary not specified"}</span><button className="button button-primary small" disabled={!job.active} onClick={() => apply(job.id)}>Apply now ↗</button></div></article>)}
              {filteredJobs.length === 0 && <div className="empty-state"><div>⌕</div><h3>No jobs found</h3><p>Try another search, or check back when companies post new roles.</p></div>}
            </div>
          </section>
        </>}

        {tab === "post" && isCompany && <section className="section narrow"><span className="eyebrow">FOR EMPLOYERS</span><h2>Post a new opportunity</h2><p className="muted">Share the role details so candidates can discover and apply.</p><form className="panel form-panel" onSubmit={postJob}><div className="form-grid"><label>Job title<input required value={jobForm.title} onChange={e => setJobForm({...jobForm,title:e.target.value})} placeholder="e.g. Java Developer"/></label><label>Location<input required value={jobForm.location} onChange={e => setJobForm({...jobForm,location:e.target.value})}/></label><label>Job type<select value={jobForm.jobType} onChange={e => setJobForm({...jobForm,jobType:e.target.value})}><option>Full-time</option><option>Internship</option><option>Part-time</option><option>Contract</option></select></label><label>Salary range<input value={jobForm.salaryRange} onChange={e => setJobForm({...jobForm,salaryRange:e.target.value})} placeholder="e.g. 5-8 LPA"/></label><label>Experience<input value={jobForm.experience} onChange={e => setJobForm({...jobForm,experience:e.target.value})} placeholder="e.g. Fresher"/></label><label>Required skills<input value={jobForm.requiredSkills} onChange={e => setJobForm({...jobForm,requiredSkills:e.target.value})} placeholder="Java, Spring Boot, SQL"/></label></div><label>Job description<textarea required rows="5" value={jobForm.description} onChange={e => setJobForm({...jobForm,description:e.target.value})} placeholder="Describe the role and responsibilities..."/></label><button className="button button-primary">Publish job</button></form></section>}

        {tab === "myjobs" && isCompany && <section className="section"><div className="section-heading"><div><span className="eyebrow">EMPLOYER DASHBOARD</span><h2>Your job postings</h2></div><button className="button button-primary" onClick={() => setTab("post")}>+ Post a job</button></div><div className="table-wrap panel"><table><thead><tr><th>Job title</th><th>Location</th><th>Type</th><th>Status</th></tr></thead><tbody>{applications.map(job => <tr key={job.id}><td>{job.title}</td><td>{job.location}</td><td>{job.jobType}</td><td>{job.active ? "Open" : "Closed"}</td></tr>)}</tbody></table>{applications.length === 0 && <p className="empty-inline">You have not posted any jobs yet.</p>}</div></section>}

        {tab === "applications" && user && <section className="section"><span className="eyebrow">DASHBOARD</span><h2>{isCompany ? "Applications for your jobs" : "Your applications"}</h2><p className="muted">{isCompany ? "Review candidates and update application status." : "Keep track of the roles you have applied for."}</p>
          {isCompany ? <div className="empty-state"><h3>Review applications by job</h3><p>Open the Applications endpoint for each job using the company ID. This dashboard view can be expanded to show candidate details.</p><p className="muted">Your company account ID: {user.id}</p></div> :
          <div className="table-wrap panel"><table><thead><tr><th>Job</th><th>Company</th><th>Applied on</th><th>Status</th></tr></thead><tbody>{applications.map(app => <tr key={app.id}><td>{app.job?.title || `Job #${app.job?.id || ""}`}</td><td>{app.job?.companyName || "Company"}</td><td>{app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : "—"}</td><td><span className="status status-open">{app.status}</span></td></tr>)}</tbody></table>{applications.length === 0 && <p className="empty-inline">You have not applied for any jobs yet.</p>}</div>}
        </section>}
      </main>
      <footer><div className="footer-brand">CareerConnect</div><span>Job Recruitment &amp; Placement Management Platform</span><span>© {new Date().getFullYear()} CareerConnect</span></footer>
    </div>
  );
}

export default App;
