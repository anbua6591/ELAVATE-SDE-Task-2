import React, { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { ShieldCheck, FileText, Search, BadgeCheck, LayoutDashboard, LogOut, ArrowRight, CheckCircle2, AlertCircle, Menu, X } from "lucide-react";

const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const initialApplications = [
  { id: "APP-0001", name: "Arun Kumar", phone: "9876543210", gender: "Male", city: "Chennai", state: "Tamil Nadu", status: "Pending", submittedAt: "2026-12-08" },
  { id: "APP-0002", name: "Priya S", phone: "9123456780", gender: "Female", city: "Coimbatore", state: "Tamil Nadu", status: "Approved", submittedAt: "2026-12-07" },
  { id: "APP-0003", name: "Rahul Das", phone: "9988776655", gender: "Male", city: "Kochi", state: "Kerala", status: "Rejected", submittedAt: "2026-12-06" }
];

const initialCertificates = [
  { id: "CERT-0001", applicationId: "APP-0002", name: "Priya S", phone: "9123456780", city: "Coimbatore", state: "Tamil Nadu", issuedOn: "2026-12-07", status: "Valid" }
];

function readStore(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [applications, setApplications] = useState(() => readStore("credvault_applications", initialApplications));
  const [certificates, setCertificates] = useState(() => readStore("credvault_certificates", initialCertificates));
  const [adminLoggedIn, setAdminLoggedIn] = useState(() => localStorage.getItem("credvault_admin") === "true");

  useEffect(() => localStorage.setItem("credvault_applications", JSON.stringify(applications)), [applications]);
  useEffect(() => localStorage.setItem("credvault_certificates", JSON.stringify(certificates)), [certificates]);
  useEffect(() => localStorage.setItem("credvault_admin", String(adminLoggedIn)), [adminLoggedIn]);

  function addApplication(formData) {
    const nextNumber = applications.reduce((max, item) => {
      const number = Number(item.id.split("-")[1]) || 0;
      return Math.max(max, number);
    }, 0) + 1;
    const newApplication = {
      ...formData,
      id: `APP-${String(nextNumber).padStart(4, "0")}`,
      status: "Pending",
      submittedAt: new Date().toISOString().slice(0, 10)
    };
    setApplications(current => [newApplication, ...current]);
    return newApplication.id;
  }

  function updateApplication(id, status) {
    setApplications(current => current.map(app => app.id === id ? { ...app, status } : app));
    if (status === "Approved") {
      const app = applications.find(item => item.id === id);
      if (app && !certificates.some(cert => cert.applicationId === id)) {
        const nextNumber = certificates.reduce((max, item) => {
          const number = Number(item.id.split("-")[1]) || 0;
          return Math.max(max, number);
        }, 0) + 1;
        setCertificates(current => [{
          id: `CERT-${String(nextNumber).padStart(4, "0")}`,
          applicationId: app.id,
          name: app.name,
          phone: app.phone,
          city: app.city,
          state: app.state,
          issuedOn: new Date().toISOString().slice(0, 10),
          status: "Valid"
        }, ...current]);
      }
    }
  }

  function revokeCertificate(id) {
    setCertificates(current => current.map(cert => cert.id === id ? { ...cert, status: "Revoked" } : cert));
  }

  return (
    <div className="app-shell">
      <Header adminLoggedIn={adminLoggedIn} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/request" element={<RequestPage onSubmit={addApplication} />} />
          <Route path="/track" element={<TrackPage applications={applications} />} />
          <Route path="/verify" element={<VerifyPage certificates={certificates} />} />
          <Route path="/admin/login" element={<AdminLogin onLogin={() => setAdminLoggedIn(true)} />} />
          <Route path="/admin/applications" element={<ProtectedRoute loggedIn={adminLoggedIn}><ApplicationsPage applications={applications} onUpdate={updateApplication} /></ProtectedRoute>} />
          <Route path="/admin/certificates" element={<ProtectedRoute loggedIn={adminLoggedIn}><CertificatesPage certificates={certificates} onRevoke={revokeCertificate} /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function Header({ adminLoggedIn }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  function logout() {
    localStorage.setItem("credvault_admin", "false");
    window.location.href = "/";
  }
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link to="/" className="brand"><span className="brand-icon"><ShieldCheck size={22} /></span><span>Cred<span>Vault</span></span></Link>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/request" onClick={() => setMenuOpen(false)}>Request</NavLink>
          <NavLink to="/track" onClick={() => setMenuOpen(false)}>Track</NavLink>
          <NavLink to="/verify" onClick={() => setMenuOpen(false)}>Verify</NavLink>
          {adminLoggedIn ? <><NavLink to="/admin/applications" onClick={() => setMenuOpen(false)}>Applications</NavLink><NavLink to="/admin/certificates" onClick={() => setMenuOpen(false)}>Certificates</NavLink><button className="nav-logout" onClick={logout}><LogOut size={15}/> Logout</button></> : <button className="nav-admin" onClick={() => { navigate("/admin/login"); setMenuOpen(false); }}>Admin Login</button>}
        </nav>
      </div>
    </header>
  );
}

function Home() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot" /> SIMPLE. SECURE. VERIFIED.</div>
        <h1>Certificates you can <span>trust.</span></h1>
        <p className="hero-subtitle">Certificate Issuing &amp; Verification Platform</p>
        <p className="hero-description">Request official certificates, follow your application status, and verify credentials with a simple, transparent process.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/request">Request Certificate <ArrowRight size={17}/></Link>
          <Link className="btn btn-secondary" to="/track">Track Application</Link>
        </div>
        <Link className="verify-inline" to="/verify"><Search size={16}/> Have a certificate ID? Verify it here</Link>
      </div>
      <div className="hero-art">
        <div className="art-glow" />
        <div className="certificate-card">
          <div className="cert-top"><span className="cert-logo"><ShieldCheck size={23}/></span><span className="cert-stamp"><BadgeCheck size={17}/> VERIFIED</span></div>
          <div className="cert-small">DIGITAL CREDENTIAL</div>
          <h2>Certificate<br/>of Achievement</h2>
          <div className="cert-line" />
          <p className="cert-recipient">Issued to</p><h3>Alex Morgan</h3>
          <p className="cert-detail">For successful completion and recognition</p>
          <div className="cert-bottom"><span>CV-2026-001</span><span className="seal"><ShieldCheck size={24}/></span></div>
        </div>
        <div className="floating-check"><CheckCircle2 size={19}/><span><b>Verified</b><small>Authentic certificate</small></span></div>
      </div>
      <div className="hero-stats"><div><b>3 simple steps</b><span>Request · Track · Verify</span></div><div><b>One secure platform</b><span>Clear status updates</span></div><div><b>Easy verification</b><span>Check credentials anytime</span></div></div>
    </section>
  );
}

function PageHeading({ eyebrow, title, description }) {
  return <div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>;
}

function RequestPage({ onSubmit }) {
  const [form, setForm] = useState({ name: "", phone: "", gender: "", city: "", state: "" });
  const [applicationId, setApplicationId] = useState("");
  const [error, setError] = useState("");
  function change(event) { setForm({ ...form, [event.target.name]: event.target.value }); }
  function submit(event) {
    event.preventDefault();
    if (Object.values(form).some(value => !value.trim())) { setError("Please complete all fields."); return; }
    if (!/^[0-9]{10}$/.test(form.phone)) { setError("Enter a valid 10-digit phone number."); return; }
    setError("");
    setApplicationId(onSubmit(form));
    setForm({ name: "", phone: "", gender: "", city: "", state: "" });
  }
  return <section className="page-wrap">
    <PageHeading eyebrow="CITIZEN SERVICES" title="Request Certificate" description="Fill in your details below to submit a new certificate application."/>
    <div className="form-card">
      {applicationId ? <div className="success-panel"><CheckCircle2 size={42}/><h2>Application submitted successfully!</h2><p>Your request has been saved. Keep this ID to track your application.</p><div className="generated-id">Application ID: <strong>#{applicationId}</strong></div><Link className="btn btn-primary" to="/track">Track application <ArrowRight size={16}/></Link><button className="text-button" onClick={() => setApplicationId("")}>Submit another request</button></div> :
      <form onSubmit={submit}>
        <div className="form-grid">
          <label>Full name<input name="name" value={form.name} onChange={change} placeholder="Enter your full name" /></label>
          <label>Phone number<input name="phone" type="tel" inputMode="numeric" maxLength="10" value={form.phone} onChange={change} placeholder="10-digit mobile number" /></label>
          <fieldset className="gender-field"><legend>Gender</legend><div className="radio-row">{["Male", "Female", "Other"].map(value => <label className="radio-label" key={value}><input type="radio" name="gender" value={value} checked={form.gender === value} onChange={change}/>{value}</label>)}</div></fieldset>
          <label>City<input name="city" value={form.city} onChange={change} placeholder="Enter your city" /></label>
          <label>State<select name="state" value={form.state} onChange={change}><option value="">Select your state</option>{STATES.map(state => <option key={state}>{state}</option>)}</select></label>
        </div>
        {error && <p className="error-message"><AlertCircle size={16}/>{error}</p>}
        <button className="btn btn-primary submit-btn" type="submit">Submit application <ArrowRight size={17}/></button>
        <p className="form-note">Your information is stored locally in this demo browser.</p>
      </form>}
    </div>
  </section>;
}

function TrackPage({ applications }) {
  const [id, setId] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  function track(event) { event.preventDefault(); setResult(applications.find(app => app.id.toLowerCase() === id.trim().toLowerCase()) || null); setSearched(true); }
  return <section className="page-wrap">
    <PageHeading eyebrow="APPLICATION STATUS" title="Track Application" description="Enter the Application ID you received after submitting your request."/>
    <div className="lookup-card"><form className="lookup-form" onSubmit={track}><label>Application ID<input value={id} onChange={e => setId(e.target.value)} placeholder="Example: APP-0001" required /></label><button className="btn btn-primary" type="submit"><Search size={17}/> Track</button></form>
      {searched && (result ? <div className="result-card"><div className="result-title"><CheckCircle2/><div><b>Application found</b><span>Here are the latest details</span></div><Status status={result.status}/></div><div className="details-grid"><Detail label="Applicant name" value={result.name}/><Detail label="Application ID" value={result.id}/><Detail label="Submission date" value={result.submittedAt}/><Detail label="Current status" value={result.status}/></div></div> : <p className="error-message"><AlertCircle size={17}/> Application not found. Please check the ID and try again.</p>)}
    </div>
    <p className="demo-hint">Demo IDs: APP-0001, APP-0002, APP-0003 (or submit a new request).</p>
  </section>;
}

function VerifyPage({ certificates }) {
  const [id, setId] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  function verify(event) { event.preventDefault(); setResult(certificates.find(cert => cert.id.toLowerCase() === id.trim().toLowerCase()) || null); setSearched(true); }
  return <section className="page-wrap">
    <PageHeading eyebrow="PUBLIC VERIFICATION" title="Verify Certificate" description="Check whether a certificate issued through CredVault is authentic and currently valid."/>
    <div className="lookup-card"><form className="lookup-form" onSubmit={verify}><label>Certificate ID<input value={id} onChange={e => setId(e.target.value)} placeholder="Example: CERT-0001" required /></label><button className="btn btn-primary" type="submit"><ShieldCheck size={17}/> Verify</button></form>
      {searched && (result ? <div className="result-card"><div className="result-title"><BadgeCheck/><div><b>Certificate record found</b><span>Credential details</span></div><Status status={result.status}/></div><div className="details-grid"><Detail label="Certificate ID" value={result.id}/><Detail label="Name" value={result.name}/><Detail label="Phone" value={result.phone}/><Detail label="Issued on" value={result.issuedOn}/><Detail label="Status" value={result.status}/></div></div> : <p className="error-message"><AlertCircle size={17}/> Certificate not found. Please check the Certificate ID.</p>)}
    </div>
    <p className="demo-hint">Demo certificate ID: CERT-0001. New certificates are created when an admin issues an approved application.</p>
  </section>;
}

function AdminLogin({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  function submit(event) { event.preventDefault(); if (username === "admin" && password === "admin") { onLogin(); navigate("/admin/applications"); } else setError("Incorrect username or password."); }
  return <section className="page-wrap narrow"><PageHeading eyebrow="RESTRICTED AREA" title="Admin Login" description="Sign in to manage certificate applications and issued certificates."/><div className="form-card login-card"><div className="login-icon"><ShieldCheck size={27}/></div><form onSubmit={submit}><label>Username<input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter username" required /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" required /></label>{error && <p className="error-message"><AlertCircle size={16}/>{error}</p>}<button className="btn btn-primary full-btn" type="submit">Sign in <ArrowRight size={17}/></button></form><p className="form-note">Demo login: username <b>admin</b> · password <b>admin</b></p></div></section>;
}

function ProtectedRoute({ loggedIn, children }) {
  const navigate = useNavigate();
  useEffect(() => { if (!loggedIn) navigate("/admin/login"); }, [loggedIn, navigate]);
  return loggedIn ? children : null;
}

function ApplicationsPage({ applications, onUpdate }) {
  return <section className="page-wrap wide"><div className="admin-heading"><div><PageHeading eyebrow="ADMIN CONSOLE" title="Applications" description="Review submitted requests and decide whether to issue or reject them."/></div><div className="count-card"><b>{applications.length}</b><span>Total applications</span></div></div><div className="table-card"><div className="table-scroll"><table><thead><tr><th>Application ID</th><th>Name</th><th>Phone</th><th>Gender</th><th>City</th><th>State</th><th>Status</th><th>Action</th></tr></thead><tbody>{applications.map(app => <tr key={app.id}><td className="id-cell">{app.id}</td><td>{app.name}</td><td>{app.phone}</td><td>{app.gender}</td><td>{app.city}</td><td>{app.state}</td><td><Status status={app.status}/></td><td><div className="action-group"><button className="mini-btn approve" disabled={app.status === "Approved"} onClick={() => onUpdate(app.id, "Approved")}>Issue</button><button className="mini-btn reject" disabled={app.status === "Rejected"} onClick={() => onUpdate(app.id, "Rejected")}>Reject</button></div></td></tr>)}</tbody></table></div>{applications.length === 0 && <p className="empty-state">No applications have been submitted yet.</p>}</div><p className="demo-hint">Issuing an approved application creates a certificate in the Certificates page.</p></section>;
}

function CertificatesPage({ certificates, onRevoke }) {
  return <section className="page-wrap wide"><PageHeading eyebrow="ADMIN CONSOLE" title="Certificates" description="View issued certificates and revoke a certificate when necessary."/><div className="table-card"><div className="table-scroll"><table><thead><tr><th>Certificate ID</th><th>Name</th><th>Phone</th><th>City</th><th>State</th><th>Issued On</th><th>Status</th><th>Action</th></tr></thead><tbody>{certificates.map(cert => <tr key={cert.id}><td className="id-cell">{cert.id}</td><td>{cert.name}</td><td>{cert.phone}</td><td>{cert.city}</td><td>{cert.state}</td><td>{cert.issuedOn}</td><td><Status status={cert.status}/></td><td><button className="mini-btn reject" disabled={cert.status === "Revoked"} onClick={() => onRevoke(cert.id)}>Revoke</button></td></tr>)}</tbody></table></div>{certificates.length === 0 && <p className="empty-state">No certificates have been issued yet.</p>}</div><p className="demo-hint">Demo certificate: CERT-0001. Use the Verify page to check its status.</p></section>;
}

function Status({ status }) {
  const cls = status.toLowerCase();
  return <span className={`status-pill ${cls}`}>{status}</span>;
}
function Detail({ label, value }) { return <div className="detail-item"><span>{label}</span><b>{value}</b></div>; }
function NotFound() { return <section className="page-wrap"><PageHeading eyebrow="404" title="Page not found" description="The page you are looking for does not exist."/><Link className="btn btn-primary" to="/">Return home</Link></section>; }
function Footer() { return <footer className="site-footer"><div className="footer-inner"><span>© 2026 CredVault</span><span>Certificate Issuing &amp; Verification Platform</span><span className="footer-secure"><ShieldCheck size={15}/> Demo frontend prototype</span></div></footer>; }

export default App;