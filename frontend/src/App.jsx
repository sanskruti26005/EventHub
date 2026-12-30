
import { useEffect, useMemo, useState } from 'react';
import { Link, Routes, Route, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import {
  CalendarDays,
  Ticket,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Sparkles,
  Users,
  Wallet,
  QrCode,
  X,
  Radio
} from 'lucide-react';

import { Html5QrcodeScanner } from 'html5-qrcode';
import { api, errorMessage } from './api';
import { useAuth } from './store';

const money = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;

function Shell({ children }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">E</span>
          event<span>hub</span>
        </Link>

        <nav>
          <Link to="/">Explore</Link>
          {user && <Link to="/tickets">My tickets</Link>}
          {user?.role === 'organizer' && (
            <Link to="/organizer">Organizer</Link>
          )}
        </nav>

        <div className="top-actions">
          {user ? (
            <>
              <span className="user-chip">{user.name}</span>
              <button
                className="icon-btn"
                onClick={() => {
                  logout();
                  nav('/');
                }}
                title="Logout"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <Link className="button small" to="/login">
              Sign in
            </Link>
          )}
        </div>
      </header>

      <main>{children}</main>

      <footer>
        © 2026 EventHub
        <span>Made for people who build what’s next.</span>
      </footer>
    </div>
  );
}

function AuthPage({ mode }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'attendee'
  });

  const [msg, setMsg] = useState('');
  const { setSession } = useAuth();
  const nav = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setMsg('');

    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      setSession(data);
      nav(data.user.role === 'organizer' ? '/organizer' : '/');
    } catch (err) {
      setMsg(errorMessage(err));
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="eyebrow">YOUR NEXT EXPERIENCE STARTS HERE</div>

        <h1>
          {mode === 'login'
            ? 'Welcome back.'
            : 'Create your account.'}
        </h1>

        <p className="muted">
          Discover events, meet your community, make it count.
        </p>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <input
              placeholder="Full name"
              required
              value={form.name}
              onChange={e =>
                setForm({ ...form, name: e.target.value })
              }
            />
          )}

          <input
            type="email"
            placeholder="Email address"
            required
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            type="password"
            minLength="8"
            placeholder="Password (8+ characters)"
            required
            value={form.password}
            onChange={e =>
              setForm({ ...form, password: e.target.value })
            }
          />

          {mode === 'register' && (
            <select
              value={form.role}
              onChange={e =>
                setForm({ ...form, role: e.target.value })
              }
            >
              <option value="attendee">Attendee</option>
              <option value="organizer">Organizer</option>
            </select>
          )}

          <button className="button full">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        {msg && <p className="error">{msg}</p>}

        <p className="muted center">
          {mode === 'login'
            ? 'New to EventHub? '
            : 'Already registered? '}

          <Link to={mode === 'login' ? '/register' : '/login'}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </Link>
        </p>
      </div>
    </div>
  );
}

function Explore() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const { user } = useAuth();
  const nav = useNavigate();

  const { data = [], isLoading, error } = useQuery({
    queryKey: ['events', search, category],
    queryFn: async () =>
      (
        await api.get('/events', {
          params: { search, category }
        })
      ).data
  });

  const categories = [
    'All',
    'Technology',
    'Design',
    'Business',
    'Community'
  ];

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <Sparkles size={14} />
            THE FUTURE IS AN EXPERIENCE
          </div>

          <h1>
            Find your people.
            <br />
            <em>Find your next.</em>
          </h1>

          <p>
            Conferences, workshops and communities shaping what comes
            next. Your next big idea could start in a room like this.
          </p>

          <a className="button" href="#events">
            Explore events <span>↗</span>
          </a>
        </div>

        <div className="hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-glow" />

          <div className="hero-ticket">
            <span>EVENT PASS</span>
            <strong>
              IDEAS
              <br />
              IN MOTION
            </strong>
            <small>CONNECT · CREATE · GROW</small>
            <div className="ticket-bars">▥ ▥ ▥ ▥ ▥</div>
          </div>

          <div className="float-tag tag-top">✦ MAKE IT HAPPEN</div>
          <div className="float-tag tag-bottom">2027 / LIVE</div>
        </div>

        <div className="hero-bottom">
          <span>CURATED FOR THE CURIOUS</span>
          <span>SCROLL TO DISCOVER ↓</span>
        </div>
      </section>

      <section id="events" className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">WHAT'S HAPPENING</div>
            <h2>
              Explore <em>events.</em>
            </h2>
          </div>

          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search events or venues..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="filters">
          {categories.map(c => (
            <button
              key={c}
              className={category === c ? 'filter active' : 'filter'}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {isLoading ? (
          <p className="muted">Loading events…</p>
        ) : error ? (
          <p className="error">{errorMessage(error)}</p>
        ) : data.length === 0 ? (
          <div className="empty">
            <CalendarDays size={32} />
            <h3>No events found yet</h3>
            <p>
              Try another search, or sign in as an organizer to publish
              your first event.
            </p>

            {user?.role === 'organizer' && (
              <button
                className="button"
                onClick={() => nav('/organizer')}
              >
                Create an event
              </button>
            )}
          </div>
        ) : (
          <div className="event-grid">
            {data.map((ev, i) => (
              <EventCard key={ev._id} event={ev} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function EventCard({ event, index }) {
  const booked = event.bookedSeats?.length || 0;

  return (
    <Link to={`/events/${event._id}`} className="event-card">
      <div className={`event-cover cover-${index % 4}`}>
        <span className="cover-label">{event.category}</span>
        <span className="cover-number">0{index + 1}</span>

        <div className="cover-symbol">
          {['✳', '◈', '✦', '◎'][index % 4]}
        </div>
      </div>

      <div className="event-info">
        <div className="event-date">
          {new Date(event.startsAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          })}
        </div>

        <h3>{event.title}</h3>
        <p>{event.venue}</p>

        <div className="event-meta">
          <strong>{event.price ? money(event.price) : 'Free'}</strong>
          <span>
            {Math.max(0, event.seats - booked)} seats left ↗
          </span>
        </div>
      </div>
    </Link>
  );
}

function EventDetail() {
  const id = location.pathname.split('/').pop();

  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const qc = useQueryClient();

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: async () =>
      (await api.get(`/events/${id}`)).data
  });

  useEffect(() => {
    if (!event) return;

    const socket = io(
      (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
        .replace(/\/api$/, '')
    );

    socket.emit('event:join', id);

    socket.on('seats:updated', () => {
      qc.invalidateQueries({ queryKey: ['event', id] });
    });

    return () => {
      socket.emit('event:leave', id);
      socket.disconnect();
    };
  }, [id, event?._id, qc]);

  if (isLoading) {
    return <div className="section">Loading event…</div>;
  }

  if (!event) {
    return <div className="section">Event not found.</div>;
  }

  const taken = new Set([
    ...(event.bookedSeats || []),
    ...(event.heldSeats || [])
  ]);

  const seats = Array.from(
    { length: event.seats },
    (_, i) => `A${i + 1}`
  );

  const toggle = s => {
    setSelected(old =>
      old.includes(s)
        ? old.filter(x => x !== s)
        : old.length < 8
          ? [...old, s]
          : old
    );
  };

  const book = async () => {
    if (!user) {
      setMsg('Please sign in as an attendee first.');
      return;
    }

    if (user.role !== 'attendee') {
      setMsg('Only attendee accounts can book seats.');
      return;
    }

    setBusy(true);
    setMsg('');

    try {
      const hold = (
        await api.post(`/events/${id}/hold`, {
          seatNumbers: selected
        })
      ).data.hold;

      const result = (
        await api.post('/bookings/confirm', {
          holdId: hold._id
        })
      ).data;

      sessionStorage.setItem(
        `qr-${result.booking._id}`,
        result.qrDataUrl
      );

      setMsg(
        `Booking confirmed! Ticket ID: ${result.booking._id}. Open My tickets to view it.`
      );

      setSelected([]);

      qc.invalidateQueries({ queryKey: ['event', id] });
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section detail">
      <Link to="/" className="back">
        ← Back to explore
      </Link>

      <div className="detail-layout">
        <div>
          <div className="detail-cover">
            <span>{event.category}</span>
            <strong>{event.title}</strong>
            <small>
              {new Date(event.startsAt).toLocaleString('en-IN')}
            </small>
          </div>

          <div className="detail-description">
            <div className="eyebrow">ABOUT THIS EXPERIENCE</div>
            <h2>{event.title}</h2>
            <p>
              {event.description ||
                'Join this experience and connect with people who share your curiosity.'}
            </p>
            <p className="muted">📍 {event.venue}</p>
          </div>
        </div>

        <aside className="booking-panel">
          <div className="eyebrow">RESERVE YOUR PLACE</div>

          <h2>
            {event.price ? money(event.price) : 'Free'}
            <small>/ person</small>
          </h2>

          <p className="muted">
            Select up to 8 available seats. Your hold lasts 2 minutes.
          </p>

          <div className="seat-legend">
            <span><i /> Available</span>
            <span><i className="chosen" /> Selected</span>
            <span><i className="unavailable" /> Taken</span>
          </div>

          <div className="stage">STAGE</div>

          <div className="seat-grid">
            {seats.map(s => (
              <button
                key={s}
                disabled={taken.has(s)}
                className={`seat ${
                  selected.includes(s) ? 'selected' : ''
                }`}
                onClick={() => toggle(s)}
                title={s}
              >
                {s.slice(1)}
              </button>
            ))}
          </div>

          <div className="total-row">
            <span>{selected.length} seats selected</span>
            <strong>{money(selected.length * event.price)}</strong>
          </div>

          <button
            className="button full"
            disabled={!selected.length || busy}
            onClick={book}
          >
            {busy ? 'Processing…' : 'Confirm & mock pay'}
          </button>

          {msg && (
            <p className={msg.startsWith('Booking') ? 'success' : 'error'}>
              {msg}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}

function Tickets() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data = [], isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: async () =>
      (await api.get('/bookings/mine')).data,
    enabled: !!user
  });

  const cancel = async id => {
    if (!confirm('Cancel this ticket? A simulated refund will be recorded.')) {
      return;
    }

    try {
      await api.post(`/bookings/${id}/cancel`);
      qc.invalidateQueries({ queryKey: ['tickets'] });
    } catch (e) {
      alert(errorMessage(e));
    }
  };

  return (
    <section className="section">
      <div className="eyebrow">YOUR EVENT PASSES</div>

      <h2>
        My <em>tickets.</em>
      </h2>

      {!user ? (
        <p>
          Please <Link to="/login">sign in</Link> to view your tickets.
        </p>
      ) : isLoading ? (
        <p>Loading…</p>
      ) : data.length === 0 ? (
        <div className="empty">
          <Ticket size={32} />
          <h3>No tickets yet</h3>
          <p>Your booked experiences will appear here.</p>
          <Link className="button" to="/">
            Explore events
          </Link>
        </div>
      ) : (
        <div className="ticket-list">
          {data.map(b => (
            <TicketCard
              key={b._id}
              booking={b}
              onCancel={cancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// Updated TicketCard: generates a fresh, high-resolution QR code.
function TicketCard({ booking, onCancel }) {
  const [qr, setQr] = useState('');

  useEffect(() => {
    let active = true;

    if (!booking.qrToken) return;

    import('qrcode')
      .then(QR =>
        QR.toDataURL(booking.qrToken, {
          errorCorrectionLevel: 'L',
          type: 'image/png',
          margin: 4,
          width: 500,
          quality: 1
        })
      )
      .then(url => {
        if (active) setQr(url);
      })
      .catch(err => {
        console.error('QR generation failed:', err);
      });

    return () => {
      active = false;
    };
  }, [booking.qrToken]);

  return (
    <article className="ticket-row">
      <div className="ticket-main">
        <div className="eyebrow">
          {booking.status === 'confirmed'
            ? 'CONFIRMED PASS'
            : 'CANCELLED PASS'}
        </div>

        <h3>{booking.event?.title || 'Event'}</h3>

        <p>
          {booking.event?.venue} · {booking.seatNumbers.join(', ')}
        </p>

        <strong>{money(booking.amount)}</strong>

        <small>Booking {booking._id}</small>

        {booking.status === 'confirmed' && (
          <button
            className="text-btn danger"
            onClick={() => onCancel(booking._id)}
          >
            Cancel ticket · simulated refund
          </button>
        )}
      </div>

      {qr && booking.status === 'confirmed' ? (
        <img
          className="qr"
          src={qr}
          alt="Signed QR ticket token"
        />
      ) : (
        <div className="qr-placeholder">
          <QrCode />
        </div>
      )}
    </article>
  );
}

function Organizer() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technology',
    venue: '',
    startsAt: '',
    price: 0,
    seats: 40
  });

  const [msg, setMsg] = useState('');
  const [scan, setScan] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['organizer'],
    queryFn: async () =>
      (await api.get('/organizer/dashboard')).data,
    enabled: user?.role === 'organizer'
  });

  useEffect(() => {
    if (user?.role !== 'organizer' || isLoading) return;

    const readerElement = document.getElementById('eventhub-qr-reader');

    if (!readerElement) return;

    const scanner = new Html5QrcodeScanner(
      'eventhub-qr-reader',
      {
        fps: 10,
        qrbox: {
          width: 250,
          height: 250
        },
        rememberLastUsedCamera: true
      },
      false
    );

    let mounted = true;

    scanner.render(
      decodedText => {
        if (!mounted) return;

        setScan(decodedText);
        setMsg('QR detected! Click Verify & check in.');
      },
      () => {
        // Ignore continuous scan-frame messages.
      }
    );

    return () => {
      mounted = false;

      scanner.clear().catch(() => {
        // Scanner may already be stopped.
      });
    };
  }, [user?.role, isLoading]);

  const create = async e => {
    e.preventDefault();

    try {
      await api.post('/events', form);

      setMsg('Event published successfully.');

      setForm({
        title: '',
        description: '',
        category: 'Technology',
        venue: '',
        startsAt: '',
        price: 0,
        seats: 40
      });

      qc.invalidateQueries({ queryKey: ['organizer'] });
      qc.invalidateQueries({ queryKey: ['events'] });
    } catch (err) {
      setMsg(errorMessage(err));
    }
  };

  const checkin = async () => {
    try {
      const r = await api.post('/organizer/check-in', {
        token: scan.trim()
      });

      setMsg(r.data.message);
      setScan('');
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  if (!user) {
    return (
      <section className="section">
        <h2>Organizer portal</h2>
        <p>
          Please <Link to="/login">sign in</Link>.
        </p>
      </section>
    );
  }

  if (user.role !== 'organizer') {
    return (
      <section className="section">
        <h2>Organizer access only</h2>
        <p>Sign in with an organizer account to manage events.</p>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="eyebrow">CONTROL ROOM</div>

      <h2>
        Organizer <em>dashboard.</em>
      </h2>

      {isLoading ? (
        <p>Loading…</p>
      ) : (
        <>
          <div className="stats">
            <Stat
              icon={<CalendarDays />}
              label="Events"
              value={data?.events}
            />

            <Stat
              icon={<Users />}
              label="Bookings"
              value={data?.bookings}
            />

            <Stat
              icon={<Wallet />}
              label="Revenue"
              value={money(data?.revenue)}
            />

            <Stat
              icon={<Ticket />}
              label="Seats sold"
              value={data?.soldSeats}
            />
          </div>

          <div className="organizer-grid">
            <div className="panel">
              <div className="eyebrow">PUBLISH SOMETHING GREAT</div>
              <h3>Create an event</h3>

              <form className="stack-form" onSubmit={create}>
                <input
                  required
                  placeholder="Event title"
                  value={form.title}
                  onChange={e =>
                    setForm({ ...form, title: e.target.value })
                  }
                />

                <textarea
                  placeholder="Description"
                  value={form.description}
                  onChange={e =>
                    setForm({ ...form, description: e.target.value })
                  }
                />

                <div className="form-two">
                  <select
                    value={form.category}
                    onChange={e =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    {[
                      'Technology',
                      'Design',
                      'Business',
                      'Community'
                    ].map(x => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>

                  <input
                    required
                    placeholder="Venue"
                    value={form.venue}
                    onChange={e =>
                      setForm({ ...form, venue: e.target.value })
                    }
                  />
                </div>

                <label>
                  Event date & time
                  <input
                    required
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={e =>
                      setForm({ ...form, startsAt: e.target.value })
                    }
                  />
                </label>

                <div className="form-two">
                  <label>
                    Price (₹)
                    <input
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={e =>
                        setForm({
                          ...form,
                          price: Number(e.target.value)
                        })
                      }
                    />
                  </label>

                  <label>
                    Seats
                    <input
                      type="number"
                      min="1"
                      max="500"
                      value={form.seats}
                      onChange={e =>
                        setForm({
                          ...form,
                          seats: Number(e.target.value)
                        })
                      }
                    />
                  </label>
                </div>

                <button className="button">
                  <Plus size={16} />
                  Publish event
                </button>
              </form>
            </div>

            <div className="panel">
              <div className="eyebrow">YOUR EVENTS</div>
              <h3>Performance overview</h3>

              {data?.eventList?.length ? (
                data.eventList.map(ev => (
                  <div className="manage-event" key={ev._id}>
                    <div>
                      <strong>{ev.title}</strong>
                      <small>
                        {ev.bookedSeats.length}/{ev.seats} seats · {ev.status}
                      </small>
                    </div>

                    <a
                      href={`${
                        import.meta.env.VITE_API_URL ||
                        'http://localhost:5000/api'
                      }/organizer/events/${ev._id}/export.csv`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      CSV ↗
                    </a>
                  </div>
                ))
              ) : (
                <p className="muted">
                  Your published events will appear here.
                </p>
              )}

              <div className="checkin">
                <div className="eyebrow">
                  <Radio size={13} />
                  EVENT CHECK-IN
                </div>

                <h3>Scan attendee QR code</h3>

                <p className="muted">
                  Allow camera access and scan the QR code displayed
                  on the attendee's ticket. You can also paste the
                  signed token manually below.
                </p>

                <div className="qr-scanner-container">
                  <div id="eventhub-qr-reader" />
                </div>

                <p className="muted">
                  Camera not available? Use manual token entry.
                </p>

                <textarea
                  placeholder="Paste signed ticket token…"
                  value={scan}
                  onChange={e => setScan(e.target.value)}
                />

                <button
                  className="button"
                  disabled={!scan.trim()}
                  onClick={checkin}
                >
                  <QrCode size={16} />
                  Verify & check in
                </button>
              </div>
            </div>
          </div>

          {msg && <p className="notice">{msg}</p>}
        </>
      )}
    </section>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="stat">
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value ?? 0}</strong>
    </div>
  );
}

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Explore />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/organizer" element={<Organizer />} />
        <Route path="*" element={<Explore />} />
      </Routes>
    </Shell>
  );
}
