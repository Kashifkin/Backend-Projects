import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import "./Careers.css";

/* =========================================================
   ASSUMPTIONS — the only places that depend on your setup
========================================================= */

// Base URL of your Django API. Leave "" if Vite proxies /api to Django.
const API_BASE: string = import.meta.env.VITE_API_URL ?? "";

// Endpoints from recruitment/urls.py
const JOBS_URL = `${API_BASE}/api/recruitment/public/jobs/`;
const APPLY_URL = `${API_BASE}/api/recruitment/public/apply/`;

// The apply endpoint is IsAuthenticated, so it needs your JWT.
// "access" is a PLACEHOLDER key: change it to the key your AuthContext /
// login code actually saves the access token under (check the line in
// AuthContext that calls localStorage.setItem for the access token).

function getAccessToken(): string | null {
  return localStorage.getItem("pd_access");
}


/* ========================================================= */

/* Limits enforced by PublicJobApplicationView */
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const MAX_PHONE_LENGTH = 30;

interface Job {
  id: string | number;
  title: string;
  department: string;
  employmentType: string;
  description: string;
  requirements: string[];
  closingDate: string;
}

type Dialog = "none" | "job" | "signin" | "apply" | "logout";

type FieldName = "full_name" | "email" | "phone" | "resume";
type FormErrors = Partial<Record<FieldName | "job", string>>;

interface Feedback {
  type: "success" | "error";
  message: string;
}

/* ---------- Helpers ---------- */

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function formatEmploymentType(value: string): string {
  const text = value.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "Not specified";
}

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function parseRequirements(value: unknown): string[] {
  const lines: string[] = Array.isArray(value)
    ? value.map((item) => asString(item))
    : asString(value).split(/\r?\n/);

  return lines
    .map((line) => line.replace(/^\s*(?:[-•*·]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);
}

function normalizeJob(raw: unknown): Job | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;

  const id = r.id;
  if (typeof id !== "string" && typeof id !== "number") return null;

  const title = asString(r.title);
  if (!title) return null;

  return {
    id,
    title,
    department: asString(r.department),
    employmentType: formatEmploymentType(asString(r.employment_type)),
    description: asString(r.description),
    requirements: parseRequirements(r.requirements),
    closingDate: asString(r.closing_date),
  };
}

function extractJobs(data: unknown): Job[] {
  const list: unknown[] = Array.isArray(data)
    ? data
    : data &&
        typeof data === "object" &&
        Array.isArray((data as { results?: unknown }).results)
      ? (data as { results: unknown[] }).results
      : [];

  return list.map(normalizeJob).filter((job): job is Job => job !== null);
}

/* Reads a field from the auth user without assuming its TypeScript type */
function readUserField(user: unknown, key: string): string {
  if (!user || typeof user !== "object") return "";
  return asString((user as Record<string, unknown>)[key]);
}

function validateForm(values: {
  fullName: string;
  email: string;
  phone: string;
  resume: File | null;
}): FormErrors {
  const errors: FormErrors = {};

  if (!values.fullName.trim()) errors.full_name = "Full name is required.";

  if (!values.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  const phone = values.phone.trim();
  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (phone.length > MAX_PHONE_LENGTH) {
    errors.phone = `Phone number must be ${MAX_PHONE_LENGTH} characters or fewer.`;
  } else if (!/^[+()\-\s\d]+$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.resume) {
    errors.resume = "Please upload your CV (PDF, DOC or DOCX).";
  } else {
    const name = values.resume.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext))) {
      errors.resume = "Upload a PDF, DOC, or DOCX file.";
    } else if (values.resume.size > MAX_RESUME_BYTES) {
      errors.resume = "CV must be 5 MB or smaller.";
    }
  }

  return errors;
}

const FIELD_NAMES: FieldName[] = ["full_name", "email", "phone", "resume"];

/* ---------- Component ---------- */

export default function Careers() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [dialog, setDialog] = useState<Dialog>("none");
  const [selectedJobId, setSelectedJobId] = useState<string | number | null>(
    null
  );

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const accountMenuRef = useRef<HTMLDivElement>(null);

  /* Application form */
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  const username =
    user?.first_name?.trim() || user?.username?.trim() || "Account";

  /* The backend uses the account's own name and email when it has them */
  const accountFullName = [
    readUserField(user, "first_name"),
    readUserField(user, "last_name"),
  ]
    .filter(Boolean)
    .join(" ");
  const accountEmail = readUserField(user, "email");

  /* Always read the job from the list so the title can never be stale */
  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  );

  const busy = loggingOut || submitting;

  /* ---------- Fetch jobs ---------- */
  useEffect(() => {
    const controller = new AbortController();

    async function loadJobs() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(JOBS_URL, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        setJobs(extractJobs(await response.json()));
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Failed to load jobs:", err);
        setError("We couldn't load job openings right now.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadJobs();
    return () => controller.abort();
  }, [reloadKey]);

  /* ---------- Resume the application after login ---------- */
  const applyParam = searchParams.get("apply");

  useEffect(() => {
    if (!applyParam || loading || jobs.length === 0) return;

    const job = jobs.find((item) => String(item.id) === applyParam);

    if (!job) {
      setSearchParams({}, { replace: true });
      return;
    }

    if (user) {
      setSearchParams({}, { replace: true });
      openApplyForm(job);
    } else if (dialog === "none") {
      setSelectedJobId(job.id);
      setDialog("job");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyParam, loading, jobs, user]);

  /* ---------- Close account menu on outside click / Escape ---------- */
  useEffect(() => {
    if (!accountMenuOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setAccountMenuOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountMenuOpen]);

  /* ---------- Escape closes dialogs; page behind stops scrolling ---------- */
  useEffect(() => {
    if (dialog === "none") return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) closeDialog();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialog, busy]);

  /* ---------- Handlers ---------- */
  function resetForm() {
    setFullName(accountFullName);
    setEmail(accountEmail);
    setPhone("");
    setCoverLetter("");
    setResume(null);
    setFormErrors({});
    setFeedback(null);
    setFileInputKey((key) => key + 1);
  }

  function openJob(job: Job) {
    setSelectedJobId(job.id);
    setDialog("job");
  }

  function openApplyForm(job: Job) {
    setSelectedJobId(job.id);
    resetForm();
    setDialog("apply");
  }

  function closeDialog() {
    setDialog("none");
    setSelectedJobId(null);
  }

  function handleApplyClick() {
    if (!selectedJob) return;

    if (user) {
      openApplyForm(selectedJob);
    } else {
      setDialog("signin");
    }
  }

  function handleSignIn() {
    if (!selectedJob) return;

    navigate("/login", {
      state: {
        from: {
          pathname: location.pathname,
          search: `?apply=${encodeURIComponent(String(selectedJob.id))}`,
          hash: "",
        },
      },
    });
  }

  function handleLogoutClick() {
    setAccountMenuOpen(false);
    setDialog("logout");
  }

  
async function confirmLogout() {
  if (loggingOut) return;

  setLoggingOut(true);

  const currentPath =
    location.pathname + location.search + location.hash;

  try {
    // Remember the page the user logged out from.
    sessionStorage.setItem("pd_return_path", currentPath);

    await signOut();

    setDialog("none");

    navigate("/login", {
      replace: true,
      state: { from: currentPath },
    });
  } catch (error) {
    console.error("Logout failed:", error);
  } finally {
    setLoggingOut(false);
  }
}


  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setResume(file);
    setFormErrors((current) => ({ ...current, resume: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !selectedJob || feedback?.type === "success") return;

    const errors = validateForm({ fullName, email, phone, resume });
    setFormErrors(errors);
    setFeedback(null);

    if (Object.keys(errors).length > 0) return;

    const token = getAccessToken();
    if (!token) {
      setFeedback({
        type: "error",
        message:
          "We couldn't find your login session. Please log out, sign in again, and resubmit your application.",
      });
      return;
    }

    const body = new FormData();
    body.append("job", String(selectedJob.id));
    body.append("full_name", fullName.trim());
    body.append("email", email.trim());
    body.append("phone", phone.trim());
    body.append("cover_letter", coverLetter.trim());
    if (resume) body.append("resume", resume);

    setSubmitting(true);

    try {
      // No Content-Type header: the browser sets the multipart boundary.
      const response = await fetch(APPLY_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body,
      });

      let data: Record<string, unknown> = {};
      try {
        data = (await response.json()) as Record<string, unknown>;
      } catch {
        /* non-JSON response */
      }

      if (response.ok) {
        setFeedback({
          type: "success",
          message:
            asString(data.message) ||
            "Your application was submitted successfully.",
        });
        return;
      }

      if (response.status === 401) {
        setFeedback({
          type: "error",
          message:
            "Your session could not be verified or has expired. Please log out, sign in again, and resubmit your application.",
        });
        return;
      }

      /* The backend returns { field: "message" } for validation errors */
      const fieldErrors: FormErrors = {};
      for (const key of [...FIELD_NAMES, "job"] as const) {
        const value = data[key];
        const message = Array.isArray(value)
          ? asString(value[0])
          : asString(value);
        if (message) fieldErrors[key] = message;
      }

      const { job: jobError, ...inlineErrors } = fieldErrors;
      setFormErrors(inlineErrors);

      setFeedback({
        type: "error",
        message:
          jobError ||
          asString(data.detail) ||
          (Object.keys(inlineErrors).length > 0
            ? "Please fix the highlighted fields and try again."
            : "We couldn't submit your application. Please try again."),
      });
    } catch (err) {
      console.error("Application failed:", err);
      setFeedback({
        type: "error",
        message:
          "We couldn't reach the server. Check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function renderAccountButton() {
    if (!user) {
      return (
        <Link
          to="/login"
          state={{
            from: {
              pathname: location.pathname,
              search: location.search,
              hash: location.hash,
            },
          }}
          className="careers-login-button"
        >
          Login <span aria-hidden="true">→</span>
        </Link>
      );
    }

    return (
      <div className="careers-account-menu" ref={accountMenuRef}>
        <button
          type="button"
          className="careers-account-button"
          aria-haspopup="menu"
          aria-expanded={accountMenuOpen}
          onClick={() => setAccountMenuOpen((open) => !open)}
        >
          {username}
        </button>

        {accountMenuOpen && (
          <div className="careers-account-dropdown" role="menu">
            <button type="button" role="menuitem" onClick={handleLogoutClick}>
              Logout
            </button>
          </div>
        )}
      </div>
    );
  }

  function renderMeta(job: Job) {
    return (
      <ul className="careers-meta">
        {job.department && <li>{job.department}</li>}
        <li>{job.employmentType}</li>
        {job.closingDate && formatDate(job.closingDate) && (
          <li>Closes {formatDate(job.closingDate)}</li>
        )}
      </ul>
    );
  }

  const submitted = feedback?.type === "success";

  /* ---------- Render ---------- */
  return (
    <div className="careers-page" id="top">
      <header className="careers-header">
        <nav className="careers-navbar" aria-label="Main navigation">
          <Link
            to="/"
            className="careers-logo"
            aria-label="PeopleDesk home"
            onClick={() => setMobileNavOpen(false)}
          >
            <span className="careers-logo-icon" aria-hidden="true">
              P
            </span>
            <span>
              People<span className="careers-logo-accent">Desk</span>
            </span>
          </Link>

          {/* Mobile hamburger button */}
          <button
            type="button"
            className="careers-nav-toggle"
            aria-label={
              mobileNavOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={mobileNavOpen}
            aria-controls="careers-navigation-links"
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            <span className="careers-nav-toggle-bar" />
            <span className="careers-nav-toggle-bar" />
            <span className="careers-nav-toggle-bar" />
          </button>

          {/* Navigation links */}
          <div
            id="careers-navigation-links"
            className={`careers-nav-links ${
              mobileNavOpen ? "is-open" : ""
            }`}
          >
            <NavLink
              to="/"
              end
              onClick={() => setMobileNavOpen(false)}
            >
              Home
            </NavLink>

            <NavLink
              to="/about"
              onClick={() => setMobileNavOpen(false)}
            >
              About
            </NavLink>

            <NavLink
              to="/careers"
              onClick={() => setMobileNavOpen(false)}
            >
              Careers
            </NavLink>

            <NavLink
              to="/contact"
              onClick={() => setMobileNavOpen(false)}
            >
              Contact
            </NavLink>
          </div>

          {/* Keep account dropdown independent from mobile navigation */}
          {renderAccountButton()}
        </nav>
      </header>

      <main className="careers-main">
        <section className="careers-intro">
          <h1>Careers</h1>
          <p>Explore our current openings and find your place at PeopleDesk.</p>
        </section>

        <section className="careers-jobs" aria-live="polite">
          {loading && <p className="careers-status">Loading job openings…</p>}

          {!loading && error && (
            <div className="careers-status careers-status-error">
              <p>{error}</p>
              <button
                type="button"
                className="careers-retry-button"
                onClick={() => setReloadKey((key) => key + 1)}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && jobs.length === 0 && (
            <p className="careers-status">
              There are no open positions at the moment. Please check back soon.
            </p>
          )}

          {!loading && !error && jobs.length > 0 && (
            <div className="careers-grid">
              {jobs.map((job) => (
                <article className="careers-card" key={job.id}>
                  <h2>{job.title}</h2>
                  {renderMeta(job)}

                  {job.description && (
                    <p className="careers-card-summary">{job.description}</p>
                  )}

                  <button
                    type="button"
                    className="careers-card-button"
                    onClick={() => openJob(job)}
                  >
                    View details
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="careers-footer">
        <span>
          © {new Date().getFullYear()} PeopleDesk. All rights reserved.
        </span>
        <a href="#top">Back to top ↑</a>
      </footer>

      {/* ONE overlay at a time — never stacked */}
      {dialog !== "none" && (
        <div
          className="careers-overlay"
          onClick={() => {
            if (!busy) closeDialog();
          }}
        >
          {/* JOB DETAILS */}
          {dialog === "job" && selectedJob && (
            <div
              className="careers-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="careers-job-title"
              onClick={(event) => event.stopPropagation()}
            >
              <header className="careers-modal-header">
                <div>
                  <h2 id="careers-job-title">{selectedJob.title}</h2>
                  {renderMeta(selectedJob)}
                </div>
                <button
                  type="button"
                  className="careers-close-button"
                  aria-label="Close"
                  onClick={closeDialog}
                >
                  ×
                </button>
              </header>

              <div className="careers-modal-body">
                {selectedJob.description && (
                  <section>
                    <h3>Description</h3>
                    <p className="careers-description">
                      {selectedJob.description}
                    </p>
                  </section>
                )}

                {selectedJob.requirements.length > 0 && (
                  <section>
                    <h3>Requirements</h3>
                    <ul className="careers-requirements">
                      {selectedJob.requirements.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              <footer className="careers-modal-footer">
                <button
                  type="button"
                  className="careers-secondary-button"
                  onClick={closeDialog}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="careers-primary-button"
                  onClick={handleApplyClick}
                >
                  Apply for this job
                </button>
              </footer>
            </div>
          )}

          {/* SIGN-IN REQUIRED */}
          {dialog === "signin" && selectedJob && (
            <div
              className="careers-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="careers-signin-title"
              aria-describedby="careers-signin-description"
              onClick={(event) => event.stopPropagation()}
            >
              <h2 id="careers-signin-title">Sign in required</h2>
              <p id="careers-signin-description">
                Please sign in before applying for this job.
              </p>
              <div className="careers-dialog-actions">
                <button
                  type="button"
                  className="careers-secondary-button"
                  onClick={closeDialog}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="careers-primary-button"
                  onClick={handleSignIn}
                >
                  Sign In
                </button>
              </div>
            </div>
          )}

          {/* APPLICATION FORM */}
          {dialog === "apply" && selectedJob && (
            <form
              className="careers-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="careers-apply-title"
              noValidate
              onClick={(event) => event.stopPropagation()}
              onSubmit={handleSubmit}
            >
              <header className="careers-modal-header">
                <div>
                  <p className="careers-modal-eyebrow">Apply for</p>
                  <h2 id="careers-apply-title">{selectedJob.title}</h2>
                </div>
                <button
                  type="button"
                  className="careers-close-button"
                  aria-label="Close"
                  disabled={submitting}
                  onClick={closeDialog}
                >
                  ×
                </button>
              </header>

              <div className="careers-modal-body">
                {feedback && (
                  <div
                    className={`careers-alert careers-alert-${feedback.type}`}
                    role={feedback.type === "error" ? "alert" : "status"}
                  >
                    {feedback.message}
                  </div>
                )}

                {!submitted && (
                  <div className="careers-form">
                    <div className="careers-field">
                      <label htmlFor="careers-full-name">Full name *</label>
                      <input
                        id="careers-full-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        readOnly={Boolean(accountFullName)}
                        aria-invalid={Boolean(formErrors.full_name)}
                        onChange={(event) => setFullName(event.target.value)}
                      />
                      {formErrors.full_name && (
                        <span className="careers-field-error">
                          {formErrors.full_name}
                        </span>
                      )}
                    </div>

                    <div className="careers-field">
                      <label htmlFor="careers-email">Email address *</label>
                      <input
                        id="careers-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        readOnly={Boolean(accountEmail)}
                        aria-invalid={Boolean(formErrors.email)}
                        onChange={(event) => setEmail(event.target.value)}
                      />
                      {formErrors.email && (
                        <span className="careers-field-error">
                          {formErrors.email}
                        </span>
                      )}
                    </div>

                    <div className="careers-field">
                      <label htmlFor="careers-phone">Phone number *</label>
                      <input
                        id="careers-phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={MAX_PHONE_LENGTH}
                        value={phone}
                        aria-invalid={Boolean(formErrors.phone)}
                        onChange={(event) => setPhone(event.target.value)}
                      />
                      {formErrors.phone && (
                        <span className="careers-field-error">
                          {formErrors.phone}
                        </span>
                      )}
                    </div>

                    <div className="careers-field">
                      <label htmlFor="careers-resume">CV / Resume *</label>
                      <input
                        key={fileInputKey}
                        id="careers-resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        aria-invalid={Boolean(formErrors.resume)}
                        onChange={handleFileChange}
                      />
                      <span className="careers-field-hint">
                        PDF, DOC or DOCX, up to 5 MB.
                      </span>
                      {formErrors.resume && (
                        <span className="careers-field-error">
                          {formErrors.resume}
                        </span>
                      )}
                    </div>

                    <div className="careers-field">
                      <label htmlFor="careers-cover-letter">
                        Cover letter <span>(optional)</span>
                      </label>
                      <textarea
                        id="careers-cover-letter"
                        rows={5}
                        value={coverLetter}
                        onChange={(event) => setCoverLetter(event.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <footer className="careers-modal-footer">
                {submitted ? (
                  <button
                    type="button"
                    className="careers-primary-button"
                    onClick={closeDialog}
                  >
                    Done
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="careers-secondary-button"
                      disabled={submitting}
                      onClick={closeDialog}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="careers-primary-button"
                      disabled={submitting}
                    >
                      {submitting ? "Submitting..." : "Submit Application"}
                    </button>
                  </>
                )}
              </footer>
            </form>
          )}

          {/* LOGOUT CONFIRMATION */}
          {dialog === "logout" && (
            <div
              className="careers-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="careers-logout-title"
              aria-describedby="careers-logout-description"
              onClick={(event) => event.stopPropagation()}
            >
              <h2 id="careers-logout-title">Confirm Logout</h2>
              <p id="careers-logout-description">
                Are you sure you want to log out of PeopleDesk?
              </p>
              <div className="careers-dialog-actions">
                <button
                  type="button"
                  className="careers-secondary-button"
                  disabled={loggingOut}
                  onClick={closeDialog}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="careers-danger-button"
                  disabled={loggingOut}
                  onClick={confirmLogout}
                >
                  {loggingOut ? "Logging out..." : "Yes, Logout"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}