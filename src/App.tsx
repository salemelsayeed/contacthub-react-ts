import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AddressBook, Search, Plus, Star, Users, BriefcaseBusiness, Heart, MoreHorizontal, Pencil, Trash2, Phone, Mail, Building2, X, ShieldAlert, LayoutDashboard, Menu } from "lucide-react";
import type { Contact, ContactForm } from "./types";

const STORAGE_KEY = "ContactListArray";
const emptyForm: ContactForm = { name: "", email: "", phone: "", company: "", category: "Personal", favorite: false, emergency: false, avatar: "" };

function readContacts(): Contact[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter((item): item is Contact =>
      item !== null && typeof item === "object" &&
      typeof item.id === "string" && typeof item.name === "string" &&
      typeof item.email === "string" && typeof item.phone === "string"
    ).map((item) => ({
      id: item.id, name: item.name, email: item.email, phone: item.phone,
      company: typeof item.company === "string" ? item.company : "",
      category: ["Personal", "Work", "Family", "Other"].includes(item.category) ? item.category : "Other",
      favorite: Boolean(item.favorite), emergency: Boolean(item.emergency),
      avatar: typeof item.avatar === "string" ? item.avatar : ""
    }));
  } catch { return []; }
}

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(part => part[0] ?? "").join("").toUpperCase();
const colors = ["#e9e6ff", "#dff4ed", "#ffe9df", "#e1efff", "#ffe5ef", "#fff1cf"];
const avatarColor = (id: string) => colors[id.charCodeAt(0) % colors.length];

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>(readContacts);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All Contacts");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ContactForm>(emptyForm);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts)); }, [contacts]);

  const filtered = useMemo(() => contacts.filter(contact => {
    const matchesQuery = [contact.name, contact.email, contact.phone, contact.company].some(value => value.toLowerCase().includes(query.toLowerCase()));
    const matchesFilter = filter === "All Contacts" || (filter === "Favorites" && contact.favorite) || (filter === "Emergency" && contact.emergency) || contact.category === filter;
    return matchesQuery && matchesFilter;
  }), [contacts, query, filter]);

  const stats = [
    { label: "Total Contacts", value: contacts.length, icon: Users, color: "purple" },
    { label: "Favorites", value: contacts.filter(c => c.favorite).length, icon: Star, color: "orange" },
    { label: "Work Contacts", value: contacts.filter(c => c.category === "Work").length, icon: BriefcaseBusiness, color: "blue" },
    { label: "Emergency", value: contacts.filter(c => c.emergency).length, icon: ShieldAlert, color: "red" }
  ];

  function openAdd() { setEditingId(null); setForm(emptyForm); setModalOpen(true); }
  function openEdit(contact: Contact) {
    setEditingId(contact.id);
    setForm({ name: contact.name, email: contact.email, phone: contact.phone, company: contact.company, category: contact.category, favorite: contact.favorite, emergency: contact.emergency, avatar: contact.avatar });
    setModalOpen(true);
  }
  function saveContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = { ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), company: form.company.trim() };
    if (editingId) setContacts(current => current.map(contact => contact.id === editingId ? { ...contact, ...clean } : contact));
    else {
      const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
      setContacts(current => [{ ...clean, id }, ...current]);
    }
    setModalOpen(false);
  }
  function removeContact(id: string) {
    if (window.confirm("Delete this contact?")) setContacts(current => current.filter(contact => contact.id !== id));
  }
  function toggleFavorite(id: string) {
    setContacts(current => current.map(contact => contact.id === id ? { ...contact, favorite: !contact.favorite } : contact));
  }

  const navItems = [
    { label: "All Contacts", icon: Users, count: contacts.length },
    { label: "Favorites", icon: Star, count: contacts.filter(c => c.favorite).length },
    { label: "Emergency", icon: ShieldAlert, count: contacts.filter(c => c.emergency).length },
    { label: "Work", icon: BriefcaseBusiness },
    { label: "Personal", icon: Heart },
    { label: "Family", icon: Users }
  ];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><span className="brand-icon"><AddressBook size={22}/></span><span>Contact<span className="brand-accent">Hub</span></span></div>
      <div className="sidebar-label">MENU</div>
      <nav className="side-nav">{navItems.map(item => {
        const Icon = item.icon;
        return <button key={item.label} className={`nav-item ${filter === item.label ? "active" : ""}`} onClick={() => { setFilter(item.label); setMobileNav(false); }}>
          <Icon size={18}/><span>{item.label}</span>{item.count !== undefined && <small>{item.count}</small>}
        </button>;
      })}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><LayoutDashboard size={18}/></div><strong>Stay organized</strong><p>Keep all your important people in one place.</p><button onClick={openAdd}>Add a contact <Plus size={14}/></button></div><div className="profile"><div className="profile-avatar">S</div><div><strong>My Workspace</strong><small>Personal account</small></div><MoreHorizontal size={18}/></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)}/>}
    <main className="main-content">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle menu"><Menu size={21}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{filter}</strong></div><div className="topbar-right"><span className="today-label">Your people, all in one place</span><div className="top-avatar">S</div></div></header>
      <section className="page-content">
        <div className="page-heading"><div><div className="eyebrow">CONTACT MANAGEMENT</div><h1>{filter}</h1><p>Manage and keep track of all your connections.</p></div><button className="primary-button" onClick={openAdd}><Plus size={18}/> Add Contact</button></div>
        <div className="stats-grid">{stats.map(stat => { const Icon = stat.icon; return <div className="stat-card" key={stat.label}><div className={`stat-icon ${stat.color}`}><Icon size={20}/></div><div><div className="stat-value">{stat.value}</div><div className="stat-label">{stat.label}</div></div><div className="stat-decoration"/></div>; })}</div>
        <div className="contacts-toolbar"><div><h2>Your contacts <span>{filtered.length}</span></h2><p>A complete list of your connections</p></div><div className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search contacts..." aria-label="Search contacts"/></div></div>
        {filtered.length ? <div className="contacts-grid">{filtered.map(contact => <article className="contact-card" key={contact.id}>
          <div className="contact-card-top"><div className="contact-person"><div className="contact-avatar" style={{ background: avatarColor(contact.id) }}>{contact.avatar ? <img src={contact.avatar} alt=""/> : initials(contact.name)}</div><div className="contact-name-wrap"><h3>{contact.name}</h3><span className="category-tag">{contact.category}</span></div></div><div className="card-actions"><button className={`icon-button favorite-button ${contact.favorite ? "is-favorite" : ""}`} onClick={() => toggleFavorite(contact.id)} aria-label="Toggle favorite"><Star size={18} fill={contact.favorite ? "currentColor" : "none"}/></button><button className="icon-button" onClick={() => openEdit(contact)} aria-label="Edit contact"><Pencil size={17}/></button><button className="icon-button delete-button" onClick={() => removeContact(contact.id)} aria-label="Delete contact"><Trash2 size={17}/></button></div></div>
          {contact.company && <div className="contact-company"><Building2 size={15}/>{contact.company}</div>}
          <div className="contact-details"><div><Mail size={15}/><span>{contact.email}</span></div><div><Phone size={15}/><span>{contact.phone}</span></div></div>
          {contact.emergency && <div className="emergency-tag"><ShieldAlert size={13}/> Emergency contact</div>}
        </article>)}</div> : <div className="empty-state"><div className="empty-icon"><AddressBook size={30}/></div><h3>{query ? "No contacts found" : "Your contact list is empty"}</h3><p>{query ? "Try another name, email, phone, or company." : "Start building your address book by adding your first contact."}</p>{!query && <button className="primary-button" onClick={openAdd}><Plus size={18}/> Add your first contact</button>}</div>}
      </section>
    </main>
    {modalOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModalOpen(false); }}><form className="contact-modal" onSubmit={saveContact}>
      <div className="modal-heading"><div><span className="eyebrow">{editingId ? "UPDATE DETAILS" : "NEW CONNECTION"}</span><h2>{editingId ? "Edit contact" : "Add a contact"}</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close"><X size={20}/></button></div>
      <label>Full name<input required autoFocus value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Alex Morgan"/></label>
      <div className="form-row"><label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="alex@example.com"/></label><label>Phone number<input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 890"/></label></div>
      <div className="form-row"><label>Company<input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Company name"/></label><label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as ContactForm["category"] })}><option>Personal</option><option>Work</option><option>Family</option><option>Other</option></select></label></div>
      <div className="check-row"><label className="check-label"><input type="checkbox" checked={form.favorite} onChange={e => setForm({ ...form, favorite: e.target.checked })}/> Mark as favorite</label><label className="check-label"><input type="checkbox" checked={form.emergency} onChange={e => setForm({ ...form, emergency: e.target.checked })}/> Emergency contact</label></div>
      <div className="modal-footer"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="primary-button">{editingId ? "Save changes" : "Add contact"}</button></div>
    </form></div>}
  </div>;
}