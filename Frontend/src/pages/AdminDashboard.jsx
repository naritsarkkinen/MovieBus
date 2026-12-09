
import { useEffect, useRef, useState } from "react";
import { fetchAdminReviews, deleteAdminReview } from "../api/adminReviews";
import AdminSidebar from "../components/AdminSidebar";
import AdminTable from "../components/AdminTable";
import "./AdminDashboard.css";


export default function AdminDashboard({ open = true, onClose, token }) {
  const [visible, setVisible] = useState(open);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const dataVersion = useRef(0);

  useEffect(() => setVisible(open), [open]);

  useEffect(() => {
    if (!visible) return;

    const handleKey = (e) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        setVisible(false);
        onClose?.();
      } else if (/^(w|a|s|d|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/i.test(e.key)) {
        e.stopImmediatePropagation();
      }
    };

    window.addEventListener("keydown", handleKey, true);
    return () => window.removeEventListener("keydown", handleKey, true);
  }, [visible, onClose]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    setReviews([]);
    setError("");
    setLoading(Boolean(token));
    if (!token) {
      setError("Sign in to MovieBus with an administrator account.");
      return;
    }
    let fetching = false;
    let denied = false;
    async function refresh() {
      if (fetching || denied || document.hidden) return;
      fetching = true;
      const version = dataVersion.current;
      try {
        const rows = await fetchAdminReviews(token);
        if (active && version === dataVersion.current) {
          setReviews(rows);
          setError("");
        }
      } catch (problem) {
        if (active) {
          denied = problem.status === 401 || problem.status === 403;
          if (denied) setReviews([]);
          setError(problem.message);
        }
      } finally {
        fetching = false;
        if (active) setLoading(false);
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [visible, token, revision]);

  async function removeReview(review) {
    await deleteAdminReview(review, token);
    dataVersion.current += 1;
    setReviews(current => current.filter(row => row.source !== review.source || row.id !== review.id));
  }

  const close = () => {
    setVisible(false);
    onClose?.();
  };

  const stats = [
    ["Total Reviews", reviews.length],
    ["Movies Reviewed", new Set(reviews.map((r) => r.movie)).size],
  ];

  if (!visible) {
    return onClose ? null : (
      <div className="adm-launch">
        <button type="button" onClick={() => setVisible(true)}>
          {"\u2726"} Open Admin Control Center
        </button>
      </div>
    );
  }

  return (
    <div className="adm-overlay"
      onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="adm-modal" role="dialog" aria-modal="true"
        aria-label="MovieBus Admin Control Center">

        <AdminSidebar
          tab="reviews"
          setTab={() => setSearch("")}
          data={{ reviews }}
        />

        <main className="adm-content">
          <header className="adm-header">
            <div>
              <p className="adm-caption">MOVIEVERSE / ADMINISTRATION</p>
              <h1>Mission Control <span>{"\u2726"}</span></h1>
              <p>Manage MovieBus community reviews.</p>
            </div>

            <div className="adm-header-actions">
              <button type="button" className="adm-close"
                onClick={close} aria-label="Close dashboard">
                {"\u00D7"}
              </button>
            </div>
          </header>

          {!loading && !error && <section className="adm-stats">
            {stats.map(([label, value]) => (
              <div className="adm-stat" key={label}>
                <div><span>{label}</span><b>{"\u2606"}</b></div>
                <strong>{String(value).padStart(2, "0")}</strong>
              </div>
            ))}
          </section>}

          <AdminTable
            reviews={reviews}
            onDelete={removeReview}
            loading={loading}
            error={error}
            onRetry={token ? () => setRevision(value => value + 1) : undefined}
            search={search}
            setSearch={setSearch}
          />

          {!token && <a href="/">Sign in to MovieBus</a>}
        </main>
      </div>
    </div>
  );
}
