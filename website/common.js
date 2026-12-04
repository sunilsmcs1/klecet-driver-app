// Shared config for KLE CET bus tracker demo (public, read-only key; writes are key/PIN-checked in the database)
const SB_URL = 'https://wkcqzcditqvvzdedcgvh.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrY3F6Y2RpdHF2dnpkZWRjZ3ZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUxOTIyNzEsImV4cCI6MjExMDc2ODI3MX0.flhneOF2HGnVkHnPLEHM1_B8OEf71NucvAVyAlRX2ig';
const sb = supabase.createClient(SB_URL, SB_KEY);
const CAMPUS = [16.4290, 74.5870]; // map start view (Chikodi)

function distM(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function ago(ts) {
  const s = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 1000));
  if (s < 60) return s + ' s ago';
  if (s < 3600) return Math.round(s / 60) + ' min ago';
  return Math.round(s / 3600) + ' h ago';
}
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

let _ac;
function beep(freqs, dur = 0.18) {
  try {
    _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    let t = _ac.currentTime;
    for (const f of freqs) {
      const o = _ac.createOscillator(), g = _ac.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(_ac.destination); o.start(t); o.stop(t + dur + 0.02);
      t += dur + 0.07;
    }
  } catch (e) {}
}

function baseMap(map) {
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
}
