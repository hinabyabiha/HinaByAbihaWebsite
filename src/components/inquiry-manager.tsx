"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Download,
  ExternalLink,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
type Inquiry = {
  id: string;
  type: string;
  name: string;
  phone: string;
  email: string | null;
  occasion: string | null;
  preferred_date: string | null;
  location: string | null;
  service_mode: string | null;
  people_count: number | null;
  coverage: string | null;
  design_title_snapshot: string | null;
  package_name_snapshot: string | null;
  budget: string | null;
  message: string;
  reference_images: string[];
  reference_image_urls: string[];
  status: string;
  admin_notes: string | null;
  quoted_price: number | null;
  is_read: boolean;
  created_at: string;
  notification_status: Record<string, string>;
};
const statuses = [
  "new",
  "contacted",
  "quoted",
  "confirmed",
  "completed",
  "cancelled",
];
export function InquiryManager() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [packageFilter, setPackageFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [message, setMessage] = useState("");
  const [retrying, setRetrying] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/inquiries");
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setItems(body.items || []);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to load requests");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    // Loading applies state only after the network request resolves; the lint rule cannot follow this async boundary.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);
  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (filter === "all" || i.status === filter) &&
          (typeFilter === "all" || i.type === typeFilter) &&
          (packageFilter === "all" ||
            i.package_name_snapshot === packageFilter) &&
          (!dateFrom ||
            Boolean(i.preferred_date && i.preferred_date >= dateFrom)) &&
          (!dateTo ||
            Boolean(i.preferred_date && i.preferred_date <= dateTo)) &&
          (!search ||
            `${i.name} ${i.phone}`
              .toLowerCase()
              .includes(search.toLowerCase())),
      ),
    [items, filter, typeFilter, packageFilter, dateFrom, dateTo, search],
  );
  const packageNames = useMemo(
    () =>
      [
        ...new Set(
          items
            .map((item) => item.package_name_snapshot)
            .filter((name): name is string => Boolean(name)),
        ),
      ].sort(),
    [items],
  );
  async function update(i: Inquiry, patch: Partial<Inquiry>) {
    const res = await fetch(`/api/admin/inquiries?id=${i.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const body = await res.json();
    if (!res.ok) {
      setMessage(body.error || "Update failed");
      return;
    }
    setItems((v) => v.map((x) => (x.id === i.id ? { ...x, ...patch } : x)));
    setMessage("Request updated.");
  }
  async function remove(i: Inquiry) {
    if (!confirm(`Delete request from ${i.name}?`)) return;
    const res = await fetch(`/api/admin/inquiries?id=${i.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setMessage("Could not delete request.");
      return;
    }
    setItems((v) => v.filter((x) => x.id !== i.id));
    setMessage("Request deleted.");
  }
  async function retryNotifications(i: Inquiry) {
    setRetrying(i.id);
    setMessage("");
    try {
      const res = await fetch(`/api/admin/inquiries/resend?id=${i.id}`, {
        method: "POST",
      });
      const body = await res.json();
      if (!res.ok)
        throw new Error(body.error || "Could not resend notifications.");
      setItems((current) =>
        current.map((item) =>
          item.id === i.id
            ? { ...item, notification_status: body.notification_status }
            : item,
        ),
      );
      setMessage("Notification retry finished.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not resend notifications.",
      );
    } finally {
      setRetrying(null);
    }
  }
  function exportCsv() {
    const cols = [
      "name",
      "phone",
      "email",
      "type",
      "occasion",
      "package_name_snapshot",
      "preferred_date",
      "location",
      "service_mode",
      "people_count",
      "coverage",
      "design_title_snapshot",
      "budget",
      "message",
      "status",
      "admin_notes",
      "quoted_price",
      "created_at",
    ];
    const cell = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const csv = [
      cols.join(","),
      ...filtered.map((i) =>
        cols.map((k) => cell(i[k as keyof Inquiry])).join(","),
      ),
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "hina-by-abiha-inquiries.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <section className="inquiry-manager">
      <div className="inquiry-tools">
        <label className="inquiry-search">
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or phone"
          />
        </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Every status</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Filter by request type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">Every request type</option>
          <option value="booking">Bookings</option>
          <option value="quote">Quotes</option>
        </select>
        <select
          aria-label="Filter by package"
          value={packageFilter}
          onChange={(e) => setPackageFilter(e.target.value)}
        >
          <option value="all">Every package</option>
          {packageNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <label className="inquiry-date-filter">
          From{" "}
          <input
            aria-label="From date"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </label>
        <label className="inquiry-date-filter">
          To{" "}
          <input
            aria-label="To date"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </label>
        <button className="button button-outline" onClick={exportCsv}>
          <Download size={14} /> Export CSV
        </button>
      </div>
      {message && <p className="crud-message">{message}</p>}
      {loading ? (
        <div className="crud-empty">Loading requests...</div>
      ) : filtered.length === 0 ? (
        <div className="crud-empty">
          <span>+</span>
          <h2>No requests to show</h2>
          <p>Requests received from the booking form will appear here.</p>
        </div>
      ) : (
        <div className="inquiry-list">
          {filtered.map((i) => (
            <details
              className={`inquiry-card ${i.is_read ? "" : "unread"}`}
              key={i.id}
              onToggle={(e) => {
                if ((e.currentTarget as HTMLDetailsElement).open && !i.is_read)
                  void update(i, { is_read: true });
              }}
            >
              <summary>
                <span className="inquiry-dot" />
                <span className="inquiry-summary">
                  <b>{i.name}</b>
                  <small>
                    {i.type} / {i.occasion || "Occasion not specified"} /{" "}
                    {new Date(i.created_at).toLocaleString()}
                  </small>
                </span>
                <span className={`status ${i.status}`}>{i.status}</span>
                <span className="inquiry-date">
                  {i.preferred_date || "Date flexible"}
                </span>
              </summary>
              <div className="inquiry-detail">
                <div className="inquiry-detail-grid">
                  <p>
                    <b>Phone</b>
                    <a href={`tel:${i.phone}`}>
                      <Phone size={12} /> {i.phone}
                    </a>
                    <a
                      href={`https://wa.me/${i.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp 
                    </a>
                  </p>
                  <p>
                    <b>Email</b>
                    {i.email ? (
                      <a href={`mailto:${i.email}`}>{i.email}</a>
                    ) : (
                      "Not provided"
                    )}
                  </p>
                  <p>
                    <b>Package / design</b>
                    {i.package_name_snapshot || "No package"}
                    <br />
                    {i.design_title_snapshot || "No design reference"}
                  </p>
                  <p>
                    <b>Event</b>
                    {i.location || "Location not provided"}
                    <br />
                    {i.service_mode || "Service mode not provided"}
                  </p>
                  <p>
                    <b>Group & coverage</b>
                    {i.people_count || "-"} people /{" "}
                    {i.coverage || "Not specified"}
                  </p>
                  <p>
                    <b>Budget</b>
                    {i.budget || "Not specified"}
                  </p>
                </div>
                <p className="inquiry-message">
                  <b>Message</b>
                  <br />
                  {i.message || "No extra note."}
                </p>
                {i.reference_image_urls.length > 0 && (
                  <div className="reference-images">
                    {i.reference_image_urls.map((u, n) => (
                      <a href={u} target="_blank" rel="noreferrer" key={u}>
                        <Image
                          src={u}
                          alt={`Customer reference ${n + 1}`}
                          width={480}
                          height={360}
                        />
                        <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                )}
                <div className="notification-state">
                  <b>Notifications</b>
                  {Object.entries(i.notification_status || {}).map(([k, v]) => (
                    <span key={k}>
                      {k.replaceAll("_", " ")}: <i className={v}>{v}</i>
                    </span>
                  ))}
                  {Object.values(i.notification_status || {}).some(
                    (value) => value !== "sent",
                  ) && (
                    <button
                      type="button"
                      className="notification-retry"
                      disabled={retrying === i.id}
                      onClick={() => void retryNotifications(i)}
                    >
                      <RefreshCw size={13} />{" "}
                      {retrying === i.id ? "Retrying..." : "Retry unsent alerts"}
                    </button>
                  )}
                </div>
                <div className="inquiry-edit">
                  <label>
                    Status
                    <select
                      value={i.status}
                      onChange={(e) =>
                        void update(i, { status: e.target.value })
                      }
                    >
                      {statuses.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Quoted price
                    <input
                      type="number"
                      min="0"
                      value={i.quoted_price ?? ""}
                      onChange={(e) =>
                        setItems((v) =>
                          v.map((x) =>
                            x.id === i.id
                              ? {
                                  ...x,
                                  quoted_price:
                                    e.target.value === ""
                                      ? null
                                      : Number(e.target.value),
                                }
                              : x,
                          ),
                        )
                      }
                      onBlur={(e) =>
                        void update(i, {
                          quoted_price:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        })
                      }
                    />
                  </label>
                  <label className="inquiry-notes">
                    Private notes
                    <textarea
                      defaultValue={i.admin_notes || ""}
                      rows={2}
                      onBlur={(e) =>
                        void update(i, { admin_notes: e.target.value })
                      }
                    />
                  </label>
                  <button
                    className="delete-button"
                    onClick={() => void remove(i)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
