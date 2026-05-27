import { useState, useMemo, useRef } from "react";

// ── 샘플 데이터 ──────────────────────────────────────────────
const INIT_BIKES = [
  { id: 1, name: "Honda CB500F", plate: "전남 가 1234", type: "네이키드", cc: 500, daily: 55000, status: "대여가능", mileage: 12400, image: "🏍️" },
  { id: 2, name: "Yamaha MT-07", plate: "전남 나 5678", type: "네이키드", cc: 700, daily: 75000, status: "대여중", mileage: 8900, image: "🏍️" },
  { id: 3, name: "Honda PCX 125", plate: "전남 다 9012", type: "스쿠터", cc: 125, daily: 35000, status: "대여가능", mileage: 22100, image: "🛵" },
  { id: 4, name: "Kawasaki Z400", plate: "전남 라 3456", type: "네이키드", cc: 400, daily: 60000, status: "정비중", mileage: 5300, image: "🏍️" },
  { id: 5, name: "Yamaha NMAX 155", plate: "전남 마 7890", type: "스쿠터", cc: 155, daily: 40000, status: "대여가능", mileage: 15600, image: "🛵" },
];
const INIT_CUSTOMERS = [
  { id: 1, name: "김민준", phone: "010-1234-5678", license: "경남 12-345678-90", joinDate: "2024-03-10" },
  { id: 2, name: "이서연", phone: "010-9876-5432", license: "전남 11-223344-55", joinDate: "2024-08-22" },
  { id: 3, name: "박지호", phone: "010-5555-1234", license: "부산 13-998877-66", joinDate: "2023-11-05" },
];
const INIT_RENTALS = [
  { id: 1, customerId: 2, bikeId: 2, startDate: "2025-05-24", endDate: "2025-05-27", days: 3, total: 225000, status: "대여중", deposit: 100000, note: "", departurePhotos: { front: null, rear: null, left: null, right: null, odometer: null }, departureMileage: 8900, returnPhotos: { front: null, rear: null, left: null, right: null, odometer: null }, returnMileage: null },
  { id: 2, customerId: 1, bikeId: 1, startDate: "2025-05-10", endDate: "2025-05-12", days: 2, total: 110000, status: "반납완료", deposit: 100000, note: "스크래치 없음", departurePhotos: { front: null, rear: null, left: null, right: null, odometer: null }, departureMileage: 12400, returnPhotos: { front: null, rear: null, left: null, right: null, odometer: null }, returnMileage: 12580 },
  { id: 3, customerId: 3, bikeId: 3, startDate: "2025-05-01", endDate: "2025-05-03", days: 2, total: 70000, status: "반납완료", deposit: 50000, note: "", departurePhotos: { front: null, rear: null, left: null, right: null, odometer: null }, departureMileage: 22100, returnPhotos: { front: null, rear: null, left: null, right: null, odometer: null }, returnMileage: 22310 },
];
const INIT_MAINTENANCE = [
  { id: 1, bikeId: 4, date: "2025-05-20", type: "엔진오일 교체", cost: 45000, note: "다음 교체: 15,000km", mechanic: "홍길동", nextDate: "2025-08-20" },
  { id: 2, bikeId: 1, date: "2025-04-15", type: "타이어 교체", cost: 120000, note: "전후 모두 교체", mechanic: "홍길동", nextDate: "2026-04-15" },
  { id: 3, bikeId: 2, date: "2025-03-10", type: "브레이크 패드 교체", cost: 65000, note: "전후 교체", mechanic: "이정수", nextDate: "2026-03-10" },
];

const STATUS_COLOR = {
  "대여가능": { bg: "#e8f5e9", text: "#2e7d32" },
  "대여중":   { bg: "#fff3e0", text: "#e65100" },
  "정비중":   { bg: "#fce4ec", text: "#b71c1c" },
  "반납완료": { bg: "#e8f5e9", text: "#2e7d32" },
};
const toKRW = (n) => Number(n || 0).toLocaleString("ko-KR") + "원";
const today = () => new Date().toISOString().slice(0, 10);

// ── 공통 컴포넌트 ─────────────────────────────────────────────
function Badge({ label }) {
  const s = STATUS_COLOR[label] || { bg: "#f0f0f0", text: "#555" };
  return <span style={{ background: s.bg, color: s.text, fontSize: 12, padding: "2px 10px", borderRadius: 20, fontWeight: 700, whiteSpace: "nowrap" }}>{label}</span>;
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, overflowY: "auto" }}>
      <div style={{ background: "#fff", borderRadius: 18, width: "100%", maxWidth: wide ? 760 : 540, maxHeight: "92vh", overflowY: "auto", boxShadow: "0 12px 50px rgba(0,0,0,0.22)", margin: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 26px 0", position: "sticky", top: 0, background: "#fff", zIndex: 2, paddingBottom: 12, borderBottom: "1px solid #f0f0f0" }}>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#1a1a2e" }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: "#888", lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: "18px 26px 26px" }}>{children}</div>
      </div>
    </div>
  );
}

function FormRow({ label, children }) {
  return (
    <div style={{ marginBottom: 13 }}>
      <label style={{ display: "block", fontSize: 12, color: "#555", marginBottom: 4, fontWeight: 700 }}>{label}</label>
      {children}
    </div>
  );
}

const iStyle = { width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #ddd", fontSize: 13, boxSizing: "border-box", outline: "none" };
const btnS = (c = "#1a1a2e") => ({ background: c, color: "#fff", border: "none", borderRadius: 9, padding: "10px 20px", cursor: "pointer", fontWeight: 700, fontSize: 13 });

// ── 사진 업로드 컴포넌트 ──────────────────────────────────────
const PHOTO_SLOTS = [
  { key: "front", label: "전면", icon: "⬆️" },
  { key: "rear",  label: "후면", icon: "⬇️" },
  { key: "left",  label: "좌측", icon: "⬅️" },
  { key: "right", label: "우측", icon: "➡️" },
  { key: "odometer", label: "계기판", icon: "🔢" },
];

function PhotoUploadGrid({ photos, onChange, label }) {
  const [lightbox, setLightbox] = useState(null);

  const handleFile = (key, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => onChange(key, e.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 10, padding: "8px 12px", background: "#f0f4ff", borderRadius: 8, borderLeft: "3px solid #5c6bc0" }}>
        📷 {label}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
        {PHOTO_SLOTS.map(slot => (
          <div key={slot.key} style={{ position: "relative" }}>
            <label style={{ cursor: "pointer", display: "block" }}>
              <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleFile(slot.key, e.target.files[0])} />
              <div style={{ aspectRatio: "1", borderRadius: 10, border: photos?.[slot.key] ? "2px solid #5c6bc0" : "2px dashed #ccc", background: photos?.[slot.key] ? "transparent" : "#fafafa", overflow: "hidden", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
                {photos?.[slot.key] ? (
                  <img src={photos[slot.key]} alt={slot.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <>
                    <div style={{ fontSize: 18 }}>{slot.icon}</div>
                    <div style={{ fontSize: 10, color: "#aaa", fontWeight: 600 }}>{slot.label}</div>
                    <div style={{ fontSize: 9, color: "#ccc" }}>클릭하여 업로드</div>
                  </>
                )}
              </div>
            </label>
            {photos?.[slot.key] && (
              <div style={{ display: "flex", gap: 3, marginTop: 4 }}>
                <button onClick={() => setLightbox(photos[slot.key])} style={{ flex: 1, fontSize: 9, padding: "3px", borderRadius: 5, border: "1px solid #ddd", background: "#f9f9f9", cursor: "pointer" }}>확대</button>
                <button onClick={() => onChange(slot.key, null)} style={{ flex: 1, fontSize: 9, padding: "3px", borderRadius: 5, border: "1px solid #ffcdd2", background: "#fff8f8", cursor: "pointer", color: "#c62828" }}>삭제</button>
              </div>
            )}
            <div style={{ fontSize: 10, color: "#888", textAlign: "center", marginTop: photos?.[slot.key] ? 0 : 4, fontWeight: 600 }}>{slot.label}</div>
          </div>
        ))}
      </div>
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <img src={lightbox} alt="확대" style={{ maxWidth: "90vw", maxHeight: "90vh", borderRadius: 12, objectFit: "contain" }} />
        </div>
      )}
    </div>
  );
}

// ── 사진 썸네일 뷰어 (읽기전용) ──────────────────────────────
function PhotoViewer({ photos, label }) {
  const [lightbox, setLightbox] = useState(null);
  const filled = PHOTO_SLOTS.filter(s => photos?.[s.key]);
  if (!filled.length) return <div style={{ fontSize: 12, color: "#bbb", fontStyle: "italic" }}>사진 없음</div>;
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, color: "#888", marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {PHOTO_SLOTS.map(slot => photos?.[slot.key] && (
          <div key={slot.key} onClick={() => setLightbox(photos[slot.key])} style={{ cursor: "pointer", width: 52, height: 52, borderRadius: 8, overflow: "hidden", border: "1px solid #ddd", position: "relative" }}>
            <img src={photos[slot.key]} alt={slot.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "rgba(0,0,0,0.5)", fontSize: 8, color: "#fff", textAlign: "center", padding: "2px 0" }}>{slot.label}</div>
          </div>
        ))}
      </div>
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <img src={lightbox} alt="확대" style={{ maxWidth: "90vw", maxHeight: "90vh", borderRadius: 12 }} />
        </div>
      )}
    </div>
  );
}

// ── 대시보드 ──────────────────────────────────────────────────
function Dashboard({ bikes, customers, rentals, maintenance }) {
  const activeRentals = rentals.filter(r => r.status === "대여중");
  const monthlyRevenue = rentals.filter(r => r.startDate?.slice(0, 7) === today().slice(0, 7)).reduce((s, r) => s + r.total, 0);
  const availableBikes = bikes.filter(b => b.status === "대여가능").length;
  const bikeStatusCount = bikes.reduce((acc, b) => { acc[b.status] = (acc[b.status] || 0) + 1; return acc; }, {});

  const statCards = [
    { label: "총 차량", value: bikes.length + "대", icon: "🏍️", color: "#e8eaf6" },
    { label: "대여 가능", value: availableBikes + "대", icon: "✅", color: "#e8f5e9" },
    { label: "현재 대여중", value: activeRentals.length + "건", icon: "🔑", color: "#fff3e0" },
    { label: "이달 매출", value: toKRW(monthlyRevenue), icon: "💰", color: "#fce4ec" },
    { label: "총 고객", value: customers.length + "명", icon: "👥", color: "#e0f7fa" },
    { label: "정비 이력", value: maintenance.length + "건", icon: "🔧", color: "#f3e5f5" },
  ];

  return (
    <div>
      <h2 style={{ fontWeight: 800, fontSize: 22, color: "#1a1a2e", marginBottom: 20 }}>대시보드</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14, marginBottom: 28 }}>
        {statCards.map(c => (
          <div key={c.label} style={{ background: c.color, borderRadius: 14, padding: "18px 16px" }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{c.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e" }}>{c.value}</div>
            <div style={{ fontSize: 13, color: "#555", marginTop: 2 }}>{c.label}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, border: "1px solid #eee" }}>
          <h3 style={{ fontWeight: 700, marginBottom: 14, color: "#1a1a2e", fontSize: 15 }}>차량 상태 현황</h3>
          {Object.entries(bikeStatusCount).map(([s, c]) => (
            <div key={s} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <Badge label={s} />
              <span style={{ fontWeight: 700, fontSize: 18, color: "#1a1a2e" }}>{c}대</span>
            </div>
          ))}
        </div>
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, border: "1px solid #eee" }}>
          <h3 style={{ fontWeight: 700, marginBottom: 14, color: "#1a1a2e", fontSize: 15 }}>현재 대여중 목록</h3>
          {activeRentals.length === 0 && <p style={{ color: "#aaa", fontSize: 13 }}>대여 중인 차량 없음</p>}
          {activeRentals.map(r => {
            const bike = bikes.find(b => b.id === r.bikeId);
            const cust = customers.find(c => c.id === r.customerId);
            return (
              <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0f0f0" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: "#1a1a2e" }}>{bike?.name}</div>
                  <div style={{ fontSize: 11, color: "#888" }}>{cust?.name} · ~{r.endDate}</div>
                </div>
                <Badge label="대여중" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── 차량 관리 ──────────────────────────────────────────────────
function BikeManager({ bikes, setBikes }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [filter, setFilter] = useState("전체");

  const filtered = filter === "전체" ? bikes : bikes.filter(b => b.status === filter);

  const openAdd = () => { setForm({ name: "", plate: "", type: "네이키드", cc: "", daily: "", status: "대여가능", mileage: "", image: "🏍️" }); setModal("add"); };
  const openEdit = (b) => { setForm({ ...b }); setModal("edit"); };

  const save = () => {
    if (!form.name || !form.plate || !form.daily) return alert("필수 항목을 입력하세요.");
    if (modal === "add") setBikes(prev => [...prev, { ...form, id: Date.now(), cc: +form.cc, daily: +form.daily, mileage: +form.mileage }]);
    else setBikes(prev => prev.map(b => b.id === form.id ? { ...form, cc: +form.cc, daily: +form.daily, mileage: +form.mileage } : b));
    setModal(null);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontWeight: 800, fontSize: 22, color: "#1a1a2e" }}>차량 관리</h2>
        <button onClick={openAdd} style={btnS()}>+ 차량 등록</button>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
        {["전체", "대여가능", "대여중", "정비중"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: "6px 16px", borderRadius: 20, border: "1.5px solid #ddd", background: filter === s ? "#1a1a2e" : "#fff", color: filter === s ? "#fff" : "#333", cursor: "pointer", fontWeight: 600, fontSize: 12 }}>{s}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: 16 }}>
        {filtered.map(bike => (
          <div key={bike.id} style={{ background: "#fff", borderRadius: 14, border: "1px solid #eee", padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontSize: 30 }}>{bike.image}</div>
              <Badge label={bike.status} />
            </div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e", marginTop: 8 }}>{bike.name}</div>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>{bike.plate} · {bike.type} · {bike.cc}cc</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 700, color: "#e65100", fontSize: 14 }}>{toKRW(bike.daily)}/일</div>
              <div style={{ fontSize: 12, color: "#888" }}>{bike.mileage.toLocaleString()}km</div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={() => openEdit(bike)} style={{ flex: 1, padding: "7px", borderRadius: 8, border: "1px solid #ddd", background: "#f9f9f9", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>✏️ 수정</button>
              <button onClick={() => { if (window.confirm("삭제하시겠습니까?")) setBikes(p => p.filter(b => b.id !== bike.id)); }} style={{ flex: 1, padding: "7px", borderRadius: 8, border: "1px solid #ffcdd2", background: "#fff8f8", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "#c62828" }}>🗑 삭제</button>
            </div>
          </div>
        ))}
      </div>
      {modal && (
        <Modal title={modal === "add" ? "차량 등록" : "차량 수정"} onClose={() => setModal(null)}>
          <FormRow label="차량명 *"><input style={iStyle} value={form.name || ""} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Honda CB500F" /></FormRow>
          <FormRow label="번호판 *"><input style={iStyle} value={form.plate || ""} onChange={e => setForm(p => ({ ...p, plate: e.target.value }))} placeholder="전남 가 1234" /></FormRow>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <FormRow label="유형"><select style={iStyle} value={form.type || "네이키드"} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>{["네이키드", "스쿠터", "크루저", "스포츠", "어드벤처"].map(t => <option key={t}>{t}</option>)}</select></FormRow>
            <FormRow label="배기량(cc)"><input style={iStyle} type="number" value={form.cc || ""} onChange={e => setForm(p => ({ ...p, cc: e.target.value }))} /></FormRow>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <FormRow label="일 대여료(원) *"><input style={iStyle} type="number" value={form.daily || ""} onChange={e => setForm(p => ({ ...p, daily: e.target.value }))} /></FormRow>
            <FormRow label="현재 주행거리(km)"><input style={iStyle} type="number" value={form.mileage || ""} onChange={e => setForm(p => ({ ...p, mileage: e.target.value }))} /></FormRow>
          </div>
          <FormRow label="상태"><select style={iStyle} value={form.status || "대여가능"} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>{["대여가능", "대여중", "정비중"].map(s => <option key={s}>{s}</option>)}</select></FormRow>
          <FormRow label="아이콘"><select style={iStyle} value={form.image || "🏍️"} onChange={e => setForm(p => ({ ...p, image: e.target.value }))}>{["🏍️", "🛵"].map(i => <option key={i}>{i}</option>)}</select></FormRow>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <button onClick={() => setModal(null)} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>취소</button>
            <button onClick={save} style={btnS()}>저장</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── 대여 등록 모달 ────────────────────────────────────────────
function RentalAddModal({ bikes, customers, onSave, onClose }) {
  const [step, setStep] = useState(1); // 1: 기본정보, 2: 출발사진
  const [form, setForm] = useState({ customerId: "", bikeId: "", startDate: today(), endDate: "", days: 0, total: 0, deposit: 100000, note: "", departureMileage: "" });
  const [photos, setPhotos] = useState({ front: null, rear: null, left: null, right: null, odometer: null });

  const calcDays = (s, e) => { if (!s || !e) return 0; const d = Math.ceil((new Date(e) - new Date(s)) / 86400000); return d > 0 ? d : 0; };
  const handleField = (key, val) => {
    const nf = { ...form, [key]: val };
    if (key === "startDate" || key === "endDate") {
      const days = calcDays(key === "startDate" ? val : form.startDate, key === "endDate" ? val : form.endDate);
      const bike = bikes.find(b => b.id === +nf.bikeId);
      nf.days = days; nf.total = bike ? days * bike.daily : 0;
    }
    if (key === "bikeId") {
      const bike = bikes.find(b => b.id === +val);
      const days = calcDays(form.startDate, form.endDate);
      nf.total = bike ? days * bike.daily : 0;
      nf.departureMileage = bike ? bike.mileage : "";
    }
    setForm(nf);
  };

  const handlePhoto = (key, val) => setPhotos(p => ({ ...p, [key]: val }));
  const availableBikes = bikes.filter(b => b.status === "대여가능");

  const save = () => {
    if (!form.customerId || !form.bikeId || !form.startDate || !form.endDate) return alert("필수 항목을 입력하세요.");
    onSave({
      ...form, id: Date.now(), customerId: +form.customerId, bikeId: +form.bikeId,
      days: +form.days, total: +form.total, deposit: +form.deposit, status: "대여중",
      departureMileage: +form.departureMileage, departurePhotos: { ...photos },
      returnPhotos: { front: null, rear: null, left: null, right: null, odometer: null }, returnMileage: null,
    });
  };

  return (
    <Modal title="대여 등록" onClose={onClose} wide>
      {/* 스텝 탭 */}
      <div style={{ display: "flex", gap: 0, marginBottom: 20, borderRadius: 10, overflow: "hidden", border: "1.5px solid #ddd" }}>
        {[{ n: 1, label: "📋 기본 정보" }, { n: 2, label: "📷 출발 사진" }].map(s => (
          <button key={s.n} onClick={() => setStep(s.n)} style={{ flex: 1, padding: "10px", border: "none", background: step === s.n ? "#1a1a2e" : "#f9f9f9", color: step === s.n ? "#fff" : "#555", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>{s.label}</button>
        ))}
      </div>

      {step === 1 && (
        <>
          <FormRow label="고객 *">
            <select style={iStyle} value={form.customerId} onChange={e => handleField("customerId", e.target.value)}>
              <option value="">고객 선택</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
            </select>
          </FormRow>
          <FormRow label="차량 *">
            <select style={iStyle} value={form.bikeId} onChange={e => handleField("bikeId", e.target.value)}>
              <option value="">차량 선택 (대여 가능 차량)</option>
              {availableBikes.map(b => <option key={b.id} value={b.id}>{b.name} ({b.plate}) — {toKRW(b.daily)}/일</option>)}
            </select>
          </FormRow>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <FormRow label="대여 시작일 *"><input style={iStyle} type="date" value={form.startDate} onChange={e => handleField("startDate", e.target.value)} /></FormRow>
            <FormRow label="반납 예정일 *"><input style={iStyle} type="date" value={form.endDate} onChange={e => handleField("endDate", e.target.value)} /></FormRow>
          </div>
          {form.days > 0 && (
            <div style={{ background: "#f0f4ff", borderRadius: 10, padding: "11px 14px", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, color: "#1a1a2e" }}>{form.days}일 대여</span>
              <span style={{ fontWeight: 800, fontSize: 16, color: "#3949ab" }}>{toKRW(form.total)}</span>
            </div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <FormRow label="출발 키로수(km) *"><input style={iStyle} type="number" value={form.departureMileage} onChange={e => handleField("departureMileage", e.target.value)} placeholder="현재 키로수" /></FormRow>
            <FormRow label="보증금(원)"><input style={iStyle} type="number" value={form.deposit} onChange={e => handleField("deposit", e.target.value)} /></FormRow>
          </div>
          <FormRow label="메모"><input style={iStyle} value={form.note} onChange={e => handleField("note", e.target.value)} placeholder="특이사항" /></FormRow>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button onClick={onClose} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>취소</button>
            <button onClick={() => setStep(2)} style={btnS()}>다음: 출발 사진 →</button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <PhotoUploadGrid photos={photos} onChange={handlePhoto} label="출발 전 차량 상태 사진 (전·후·좌·우·계기판)" />
          <div style={{ background: "#fffde7", borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 12, color: "#795548" }}>
            💡 사진은 선택 항목입니다. 분쟁 예방을 위해 5장 모두 촬영을 권장합니다.
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
            <button onClick={() => setStep(1)} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>← 이전</button>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={onClose} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>취소</button>
              <button onClick={save} style={btnS("#2e7d32")}>✅ 대여 등록 완료</button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}

// ── 반납 처리 모달 ────────────────────────────────────────────
function ReturnModal({ rental, bikes, customers, onReturn, onClose }) {
  const [step, setStep] = useState(1);
  const [returnMileage, setReturnMileage] = useState("");
  const [photos, setPhotos] = useState({ front: null, rear: null, left: null, right: null, odometer: null });
  const [extraCharge, setExtraCharge] = useState(0);
  const [returnNote, setReturnNote] = useState("");

  const bike = bikes.find(b => b.id === rental.bikeId);
  const cust = customers.find(c => c.id === rental.customerId);
  const drivenKm = returnMileage && rental.departureMileage ? +returnMileage - +rental.departureMileage : null;

  const handlePhoto = (key, val) => setPhotos(p => ({ ...p, [key]: val }));

  const doReturn = () => {
    if (!returnMileage) return alert("반납 키로수를 입력하세요.");
    onReturn({ returnMileage: +returnMileage, returnPhotos: { ...photos }, extraCharge: +extraCharge, returnNote });
  };

  return (
    <Modal title={`반납 처리 — ${bike?.name}`} onClose={onClose} wide>
      {/* 스텝 탭 */}
      <div style={{ display: "flex", gap: 0, marginBottom: 20, borderRadius: 10, overflow: "hidden", border: "1.5px solid #ddd" }}>
        {[{ n: 1, label: "📷 반납 사진" }, { n: 2, label: "📋 반납 확인" }].map(s => (
          <button key={s.n} onClick={() => setStep(s.n)} style={{ flex: 1, padding: "10px", border: "none", background: step === s.n ? "#1a1a2e" : "#f9f9f9", color: step === s.n ? "#fff" : "#555", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>{s.label}</button>
        ))}
      </div>

      {/* 대여 요약 */}
      <div style={{ background: "#f5f5f5", borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", gap: 20, flexWrap: "wrap" }}>
        <div><span style={{ fontSize: 11, color: "#888" }}>고객</span><div style={{ fontWeight: 700, fontSize: 13, color: "#1a1a2e" }}>{cust?.name}</div></div>
        <div><span style={{ fontSize: 11, color: "#888" }}>대여기간</span><div style={{ fontWeight: 700, fontSize: 13, color: "#1a1a2e" }}>{rental.startDate} ~ {rental.endDate}</div></div>
        <div><span style={{ fontSize: 11, color: "#888" }}>출발 키로수</span><div style={{ fontWeight: 700, fontSize: 13, color: "#1a1a2e" }}>{rental.departureMileage?.toLocaleString()}km</div></div>
        <div><span style={{ fontSize: 11, color: "#888" }}>대여금액</span><div style={{ fontWeight: 700, fontSize: 13, color: "#e65100" }}>{toKRW(rental.total)}</div></div>
      </div>

      {/* 출발 사진 미리보기 */}
      {step === 1 && rental.departurePhotos && Object.values(rental.departurePhotos).some(Boolean) && (
        <div style={{ marginBottom: 14 }}>
          <PhotoViewer photos={rental.departurePhotos} label="출발 시 촬영 사진" />
        </div>
      )}

      {step === 1 && (
        <>
          <PhotoUploadGrid photos={photos} onChange={handlePhoto} label="반납 차량 상태 사진 (전·후·좌·우·계기판)" />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button onClick={onClose} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>취소</button>
            <button onClick={() => setStep(2)} style={btnS()}>다음: 반납 확인 →</button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 4 }}>
            <FormRow label="반납 키로수(km) *">
              <input style={iStyle} type="number" value={returnMileage} onChange={e => setReturnMileage(e.target.value)} placeholder="반납 시 키로수" />
            </FormRow>
            <FormRow label="추가 요금(원)">
              <input style={iStyle} type="number" value={extraCharge} onChange={e => setExtraCharge(e.target.value)} placeholder="손상·연료 부족 등" />
            </FormRow>
          </div>
          {drivenKm !== null && drivenKm >= 0 && (
            <div style={{ background: "#e8f5e9", borderRadius: 10, padding: "10px 14px", marginBottom: 12, fontSize: 13, color: "#2e7d32", fontWeight: 700 }}>
              주행 거리: {drivenKm.toLocaleString()}km
            </div>
          )}
          <FormRow label="반납 메모">
            <input style={iStyle} value={returnNote} onChange={e => setReturnNote(e.target.value)} placeholder="스크래치, 손상 내용 등" />
          </FormRow>
          {/* 반납 사진 미리보기 */}
          {Object.values(photos).some(Boolean) && (
            <div style={{ marginBottom: 14 }}>
              <PhotoViewer photos={photos} label="반납 시 촬영 사진" />
            </div>
          )}
          {/* 정산 요약 */}
          <div style={{ background: "#fff3e0", borderRadius: 12, padding: "14px 16px", marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#1a1a2e", marginBottom: 8 }}>정산 내역</div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}><span style={{ color: "#888" }}>대여 요금</span><span style={{ fontWeight: 700 }}>{toKRW(rental.total)}</span></div>
            {+extraCharge > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}><span style={{ color: "#c62828" }}>추가 요금</span><span style={{ fontWeight: 700, color: "#c62828" }}>+{toKRW(extraCharge)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, paddingTop: 8, borderTop: "1px solid #ddd", marginTop: 4 }}><span style={{ fontWeight: 700 }}>합계</span><span style={{ fontWeight: 800, color: "#e65100" }}>{toKRW(+rental.total + +extraCharge)}</span></div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
            <button onClick={() => setStep(1)} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>← 이전</button>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={onClose} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>취소</button>
              <button onClick={doReturn} style={btnS("#c62828")}>🔁 반납 완료 처리</button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}

// ── 대여 상세 모달 ────────────────────────────────────────────
function RentalDetailModal({ rental, bikes, customers, onClose }) {
  const bike = bikes.find(b => b.id === rental.bikeId);
  const cust = customers.find(c => c.id === rental.customerId);
  const drivenKm = rental.returnMileage && rental.departureMileage ? rental.returnMileage - rental.departureMileage : null;

  return (
    <Modal title="대여 상세 정보" onClose={onClose} wide>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
        <div style={{ background: "#f8f9ff", borderRadius: 12, padding: 14 }}>
          <div style={{ fontSize: 11, color: "#888", fontWeight: 700, marginBottom: 8 }}>차량 정보</div>
          <div style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e" }}>{bike?.image} {bike?.name}</div>
          <div style={{ fontSize: 12, color: "#888" }}>{bike?.plate} · {bike?.type}</div>
        </div>
        <div style={{ background: "#f8f9ff", borderRadius: 12, padding: 14 }}>
          <div style={{ fontSize: 11, color: "#888", fontWeight: 700, marginBottom: 8 }}>고객 정보</div>
          <div style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e" }}>{cust?.name}</div>
          <div style={{ fontSize: 12, color: "#888" }}>{cust?.phone}</div>
        </div>
      </div>
      <div style={{ background: "#f5f5f5", borderRadius: 12, padding: 14, marginBottom: 16, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
        <div><div style={{ fontSize: 11, color: "#888" }}>대여기간</div><div style={{ fontWeight: 700, fontSize: 13 }}>{rental.startDate} ~ {rental.endDate}</div></div>
        <div><div style={{ fontSize: 11, color: "#888" }}>출발 키로수</div><div style={{ fontWeight: 700, fontSize: 13 }}>{rental.departureMileage?.toLocaleString()}km</div></div>
        {rental.returnMileage && <div><div style={{ fontSize: 11, color: "#888" }}>반납 키로수</div><div style={{ fontWeight: 700, fontSize: 13 }}>{rental.returnMileage?.toLocaleString()}km</div></div>}
        {drivenKm !== null && <div><div style={{ fontSize: 11, color: "#888" }}>주행 거리</div><div style={{ fontWeight: 700, fontSize: 13, color: "#2e7d32" }}>{drivenKm.toLocaleString()}km</div></div>}
        <div><div style={{ fontSize: 11, color: "#888" }}>대여 요금</div><div style={{ fontWeight: 700, fontSize: 13, color: "#e65100" }}>{toKRW(rental.total)}</div></div>
        {rental.extraCharge > 0 && <div><div style={{ fontSize: 11, color: "#888" }}>추가 요금</div><div style={{ fontWeight: 700, fontSize: 13, color: "#c62828" }}>+{toKRW(rental.extraCharge)}</div></div>}
      </div>
      {/* 출발 사진 */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 8, padding: "8px 12px", background: "#f0f4ff", borderRadius: 8, borderLeft: "3px solid #5c6bc0" }}>📷 출발 시 차량 상태 사진</div>
        <PhotoViewer photos={rental.departurePhotos} label="" />
      </div>
      {/* 반납 사진 */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 8, padding: "8px 12px", background: "#e8f5e9", borderRadius: 8, borderLeft: "3px solid #2e7d32" }}>📷 반납 시 차량 상태 사진</div>
        <PhotoViewer photos={rental.returnPhotos} label="" />
      </div>
      {rental.returnNote && <div style={{ background: "#fff8f8", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "#c62828" }}>📝 반납 메모: {rental.returnNote}</div>}
      {rental.note && <div style={{ marginTop: 8, background: "#f9f9f9", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "#555" }}>📝 메모: {rental.note}</div>}
    </Modal>
  );
}

// ── 대여 관리 ──────────────────────────────────────────────────
function RentalManager({ rentals, setRentals, bikes, setBikes, customers }) {
  const [addModal, setAddModal] = useState(false);
  const [returnRental, setReturnRental] = useState(null);
  const [detailRental, setDetailRental] = useState(null);
  const [filter, setFilter] = useState("전체");

  const filtered = filter === "전체" ? rentals : rentals.filter(r => r.status === filter);

  const handleSave = (newRental) => {
    setRentals(prev => [...prev, newRental]);
    setBikes(prev => prev.map(b => b.id === newRental.bikeId ? { ...b, status: "대여중" } : b));
    setAddModal(false);
  };

  const handleReturn = (rental, { returnMileage, returnPhotos, extraCharge, returnNote }) => {
    setRentals(prev => prev.map(r => r.id === rental.id ? { ...r, status: "반납완료", returnMileage, returnPhotos, extraCharge, returnNote } : r));
    setBikes(prev => prev.map(b => b.id === rental.bikeId ? { ...b, status: "대여가능", mileage: returnMileage } : b));
    setReturnRental(null);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontWeight: 800, fontSize: 22, color: "#1a1a2e" }}>대여 관리</h2>
        <button onClick={() => setAddModal(true)} style={btnS()}>+ 대여 등록</button>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
        {["전체", "대여중", "반납완료"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: "6px 16px", borderRadius: 20, border: "1.5px solid #ddd", background: filter === s ? "#1a1a2e" : "#fff", color: filter === s ? "#fff" : "#333", cursor: "pointer", fontWeight: 600, fontSize: 12 }}>{s}</button>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.map(r => {
          const bike = bikes.find(b => b.id === r.bikeId);
          const cust = customers.find(c => c.id === r.customerId);
          const depPhotoCount = r.departurePhotos ? Object.values(r.departurePhotos).filter(Boolean).length : 0;
          const retPhotoCount = r.returnPhotos ? Object.values(r.returnPhotos).filter(Boolean).length : 0;
          return (
            <div key={r.id} style={{ background: "#fff", borderRadius: 14, border: "1px solid #eee", padding: "18px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e" }}>{bike?.name || "차량 미지정"}</span>
                    <Badge label={r.status} />
                  </div>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>👤 {cust?.name || "-"} · {r.startDate} ~ {r.endDate} ({r.days}일)</div>
                  <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#888" }}>
                    <span>출발 {r.departureMileage?.toLocaleString()}km</span>
                    {r.returnMileage && <span>반납 {r.returnMileage?.toLocaleString()}km</span>}
                    {r.returnMileage && r.departureMileage && <span style={{ color: "#2e7d32", fontWeight: 700 }}>주행 {(r.returnMileage - r.departureMileage).toLocaleString()}km</span>}
                  </div>
                  {/* 사진 현황 배지 */}
                  <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 12, background: depPhotoCount === 5 ? "#e8f5e9" : "#fff3e0", color: depPhotoCount === 5 ? "#2e7d32" : "#e65100", fontWeight: 700 }}>
                      출발사진 {depPhotoCount}/5
                    </span>
                    {r.status === "반납완료" && (
                      <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 12, background: retPhotoCount === 5 ? "#e8f5e9" : "#fff3e0", color: retPhotoCount === 5 ? "#2e7d32" : "#e65100", fontWeight: 700 }}>
                        반납사진 {retPhotoCount}/5
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 800, fontSize: 17, color: "#1a1a2e" }}>{toKRW(r.total)}</div>
                  {r.extraCharge > 0 && <div style={{ fontSize: 12, color: "#c62828" }}>+{toKRW(r.extraCharge)} 추가</div>}
                  <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>보증금 {toKRW(r.deposit)}</div>
                  <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", flexWrap: "wrap" }}>
                    <button onClick={() => setDetailRental(r)} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #ddd", background: "#f9f9f9", cursor: "pointer", fontSize: 11, fontWeight: 700 }}>상세보기</button>
                    {r.status === "대여중" && (
                      <button onClick={() => setReturnRental(r)} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #1a1a2e", background: "#1a1a2e", cursor: "pointer", fontSize: 11, fontWeight: 700, color: "#fff" }}>반납 처리</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {addModal && <RentalAddModal bikes={bikes} customers={customers} onSave={handleSave} onClose={() => setAddModal(false)} />}
      {returnRental && <ReturnModal rental={returnRental} bikes={bikes} customers={customers} onReturn={(data) => handleReturn(returnRental, data)} onClose={() => setReturnRental(null)} />}
      {detailRental && <RentalDetailModal rental={detailRental} bikes={bikes} customers={customers} onClose={() => setDetailRental(null)} />}
    </div>
  );
}

// ── 고객 관리 ─────────────────────────────────────────────────
function CustomerManager({ customers, setCustomers, rentals }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState("");

  const filtered = customers.filter(c => c.name.includes(search) || c.phone.includes(search));

  const save = () => {
    if (!form.name || !form.phone) return alert("이름과 전화번호를 입력하세요.");
    if (modal === "add") setCustomers(prev => [...prev, { ...form, id: Date.now(), joinDate: today() }]);
    else setCustomers(prev => prev.map(c => c.id === form.id ? { ...form } : c));
    setModal(null);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontWeight: 800, fontSize: 22, color: "#1a1a2e" }}>고객 관리</h2>
        <button onClick={() => { setForm({ name: "", phone: "", license: "" }); setModal("add"); }} style={btnS()}>+ 고객 등록</button>
      </div>
      <input style={{ ...iStyle, marginBottom: 18, maxWidth: 300 }} placeholder="이름 또는 전화번호 검색" value={search} onChange={e => setSearch(e.target.value)} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: 16 }}>
        {filtered.map(c => {
          const cr = rentals.filter(r => r.customerId === c.id);
          const spent = cr.reduce((s, r) => s + r.total, 0);
          return (
            <div key={c.id} style={{ background: "#fff", borderRadius: 14, border: "1px solid #eee", padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#e8eaf6", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 17, color: "#3949ab" }}>{c.name[0]}</div>
                <div><div style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e" }}>{c.name}</div><div style={{ fontSize: 12, color: "#888" }}>{c.phone}</div></div>
              </div>
              <div style={{ fontSize: 12, color: "#888", marginBottom: 3 }}>면허: {c.license || "-"}</div>
              <div style={{ fontSize: 12, color: "#888", marginBottom: 10 }}>가입: {c.joinDate}</div>
              <div style={{ display: "flex", justifyContent: "space-around", padding: "10px 0", borderTop: "1px solid #f0f0f0" }}>
                <div style={{ textAlign: "center" }}><div style={{ fontWeight: 800, fontSize: 17, color: "#1a1a2e" }}>{cr.length}</div><div style={{ fontSize: 11, color: "#888" }}>총 대여</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontWeight: 800, fontSize: 14, color: "#e65100" }}>{toKRW(spent)}</div><div style={{ fontSize: 11, color: "#888" }}>누적금액</div></div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <button onClick={() => { setForm({ ...c }); setModal("edit"); }} style={{ flex: 1, padding: "7px", borderRadius: 8, border: "1px solid #ddd", background: "#f9f9f9", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>✏️ 수정</button>
                <button onClick={() => { if (window.confirm("삭제하시겠습니까?")) setCustomers(p => p.filter(x => x.id !== c.id)); }} style={{ flex: 1, padding: "7px", borderRadius: 8, border: "1px solid #ffcdd2", background: "#fff8f8", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "#c62828" }}>🗑 삭제</button>
              </div>
            </div>
          );
        })}
      </div>
      {modal && (
        <Modal title={modal === "add" ? "고객 등록" : "고객 수정"} onClose={() => setModal(null)}>
          <FormRow label="이름 *"><input style={iStyle} value={form.name || ""} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></FormRow>
          <FormRow label="전화번호 *"><input style={iStyle} value={form.phone || ""} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="010-0000-0000" /></FormRow>
          <FormRow label="운전면허번호"><input style={iStyle} value={form.license || ""} onChange={e => setForm(p => ({ ...p, license: e.target.value }))} /></FormRow>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button onClick={() => setModal(null)} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>취소</button>
            <button onClick={save} style={btnS()}>저장</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── 정비 이력 관리 (차량별 필터) ─────────────────────────────
function MaintenanceManager({ maintenance, setMaintenance, bikes }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const [selectedBikeId, setSelectedBikeId] = useState("전체");

  const filteredMaint = selectedBikeId === "전체"
    ? maintenance
    : maintenance.filter(m => m.bikeId === +selectedBikeId);

  const totalCost = filteredMaint.reduce((s, m) => s + (m.cost || 0), 0);
  const selectedBike = bikes.find(b => b.id === +selectedBikeId);

  const openAdd = () => setForm({ bikeId: selectedBikeId !== "전체" ? selectedBikeId : "", date: today(), type: "", cost: "", note: "", mechanic: "", nextDate: "" });

  const save = () => {
    if (!form.bikeId || !form.type || !form.date) return alert("필수 항목을 입력하세요.");
    setMaintenance(prev => [...prev, { ...form, id: Date.now(), bikeId: +form.bikeId, cost: +form.cost }]);
    setModal(false);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontWeight: 800, fontSize: 22, color: "#1a1a2e" }}>정비 이력 관리</h2>
        <button onClick={() => { openAdd(); setModal(true); }} style={btnS()}>+ 정비 등록</button>
      </div>

      {/* 차량별 필터 — 카드 선택 방식 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#555", marginBottom: 10 }}>차량 선택</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {/* 전체 버튼 */}
          <button
            onClick={() => setSelectedBikeId("전체")}
            style={{ padding: "10px 18px", borderRadius: 12, border: selectedBikeId === "전체" ? "2px solid #1a1a2e" : "1.5px solid #ddd", background: selectedBikeId === "전체" ? "#1a1a2e" : "#fff", color: selectedBikeId === "전체" ? "#fff" : "#333", fontWeight: 700, fontSize: 13, cursor: "pointer" }}
          >
            전체 ({maintenance.length}건)
          </button>
          {bikes.map(b => {
            const cnt = maintenance.filter(m => m.bikeId === b.id).length;
            const isSelected = selectedBikeId === String(b.id);
            return (
              <button
                key={b.id}
                onClick={() => setSelectedBikeId(String(b.id))}
                style={{ padding: "10px 14px", borderRadius: 12, border: isSelected ? "2px solid #5c6bc0" : "1.5px solid #ddd", background: isSelected ? "#e8eaf6" : "#fff", color: isSelected ? "#3949ab" : "#333", fontWeight: isSelected ? 800 : 600, fontSize: 12, cursor: "pointer", textAlign: "left" }}
              >
                <div>{b.image} {b.name}</div>
                <div style={{ fontSize: 10, color: isSelected ? "#5c6bc0" : "#aaa", marginTop: 2 }}>{b.plate} · {cnt}건</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 선택된 차량 정보 + 비용 요약 */}
      <div style={{ display: "flex", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
        {selectedBike && (
          <div style={{ background: "#e8eaf6", borderRadius: 12, padding: "12px 18px", flex: 1 }}>
            <div style={{ fontSize: 12, color: "#555", marginBottom: 2 }}>선택 차량</div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e" }}>{selectedBike.image} {selectedBike.name}</div>
            <div style={{ fontSize: 12, color: "#888" }}>{selectedBike.plate} · 현재 {selectedBike.mileage?.toLocaleString()}km</div>
          </div>
        )}
        <div style={{ background: "#fff3e0", borderRadius: 12, padding: "12px 18px", flex: 1 }}>
          <div style={{ fontSize: 12, color: "#555", marginBottom: 2 }}>{selectedBikeId === "전체" ? "전체" : "선택 차량"} 정비 비용</div>
          <div style={{ fontWeight: 800, fontSize: 18, color: "#e65100" }}>{toKRW(totalCost)}</div>
          <div style={{ fontSize: 12, color: "#888" }}>총 {filteredMaint.length}건</div>
        </div>
      </div>

      {/* 정비 이력 목록 */}
      {filteredMaint.length === 0 ? (
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #eee", padding: 30, textAlign: "center", color: "#bbb", fontSize: 14 }}>
          {selectedBikeId === "전체" ? "등록된 정비 이력이 없습니다" : "이 차량의 정비 이력이 없습니다"}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filteredMaint.sort((a, b) => b.date.localeCompare(a.date)).map(m => {
            const bike = bikes.find(b => b.id === m.bikeId);
            return (
              <div key={m.id} style={{ background: "#fff", borderRadius: 14, border: "1px solid #eee", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 18 }}>🔧</span>
                    <span style={{ fontWeight: 800, fontSize: 14, color: "#1a1a2e" }}>{m.type}</span>
                  </div>
                  {selectedBikeId === "전체" && (
                    <div style={{ display: "inline-block", fontSize: 11, padding: "2px 8px", borderRadius: 10, background: "#e8eaf6", color: "#3949ab", fontWeight: 700, marginBottom: 4 }}>
                      {bike?.image} {bike?.name}
                    </div>
                  )}
                  <div style={{ fontSize: 12, color: "#888" }}>{m.date}{m.mechanic ? ` · 담당: ${m.mechanic}` : ""}</div>
                  {m.note && <div style={{ fontSize: 11, color: "#aaa", marginTop: 3 }}>{m.note}</div>}
                  {m.nextDate && <div style={{ fontSize: 11, color: "#2196f3", marginTop: 3 }}>📅 다음 정비 예정: {m.nextDate}</div>}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e", marginBottom: 8 }}>{toKRW(m.cost || 0)}</div>
                  <button onClick={() => { if (window.confirm("삭제하시겠습니까?")) setMaintenance(prev => prev.filter(x => x.id !== m.id)); }} style={{ padding: "5px 12px", borderRadius: 8, border: "1px solid #ffcdd2", background: "#fff8f8", cursor: "pointer", fontSize: 11, fontWeight: 700, color: "#c62828" }}>삭제</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 정비 등록 모달 */}
      {modal && (
        <Modal title="정비 등록" onClose={() => setModal(false)}>
          <FormRow label="차량 *">
            <select style={iStyle} value={form.bikeId} onChange={e => setForm(p => ({ ...p, bikeId: e.target.value }))}>
              <option value="">차량 선택</option>
              {bikes.map(b => <option key={b.id} value={b.id}>{b.image} {b.name} ({b.plate})</option>)}
            </select>
          </FormRow>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <FormRow label="정비 날짜 *"><input style={iStyle} type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} /></FormRow>
            <FormRow label="다음 정비 예정일"><input style={iStyle} type="date" value={form.nextDate || ""} onChange={e => setForm(p => ({ ...p, nextDate: e.target.value }))} /></FormRow>
          </div>
          <FormRow label="정비 종류 *"><input style={iStyle} value={form.type || ""} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} placeholder="엔진오일 교체, 타이어 교체..." /></FormRow>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <FormRow label="비용(원)"><input style={iStyle} type="number" value={form.cost || ""} onChange={e => setForm(p => ({ ...p, cost: e.target.value }))} /></FormRow>
            <FormRow label="담당 정비사"><input style={iStyle} value={form.mechanic || ""} onChange={e => setForm(p => ({ ...p, mechanic: e.target.value }))} /></FormRow>
          </div>
          <FormRow label="메모"><input style={iStyle} value={form.note || ""} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} /></FormRow>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button onClick={() => setModal(false)} style={{ ...btnS(), background: "#f0f0f0", color: "#333" }}>취소</button>
            <button onClick={save} style={btnS()}>저장</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── 매출 통계 ─────────────────────────────────────────────────
function RevenueStats({ rentals, bikes }) {
  const monthlyData = useMemo(() => {
    const map = {};
    rentals.forEach(r => { const m = r.startDate?.slice(0, 7); if (m) map[m] = (map[m] || 0) + r.total; });
    return Object.entries(map).sort().slice(-6);
  }, [rentals]);

  const maxVal = Math.max(...monthlyData.map(([, v]) => v), 1);
  const bikeRevenue = bikes.map(b => ({ name: b.name, total: rentals.filter(r => r.bikeId === b.id).reduce((s, r) => s + r.total, 0), count: rentals.filter(r => r.bikeId === b.id).length })).sort((a, b) => b.total - a.total);
  const totalRevenue = rentals.reduce((s, r) => s + r.total, 0);

  return (
    <div>
      <h2 style={{ fontWeight: 800, fontSize: 22, color: "#1a1a2e", marginBottom: 20 }}>매출 통계</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 24 }}>
        <div style={{ background: "#e8eaf6", borderRadius: 14, padding: 20 }}><div style={{ fontSize: 12, color: "#555", marginBottom: 4 }}>총 누적 매출</div><div style={{ fontWeight: 800, fontSize: 22, color: "#1a1a2e" }}>{toKRW(totalRevenue)}</div></div>
        <div style={{ background: "#e8f5e9", borderRadius: 14, padding: 20 }}><div style={{ fontSize: 12, color: "#555", marginBottom: 4 }}>총 대여 건수</div><div style={{ fontWeight: 800, fontSize: 22, color: "#1a1a2e" }}>{rentals.length}건</div></div>
      </div>
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #eee", padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, color: "#1a1a2e", marginBottom: 14 }}>월별 매출 현황</h3>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 140 }}>
          {monthlyData.map(([month, val]) => (
            <div key={month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <div style={{ fontSize: 10, color: "#888", fontWeight: 600 }}>{(val / 10000).toFixed(0)}만</div>
              <div style={{ width: "100%", background: "#1a1a2e", borderRadius: "5px 5px 0 0", height: Math.max((val / maxVal) * 100, 4) }} />
              <div style={{ fontSize: 10, color: "#888" }}>{month.slice(5)}월</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #eee", padding: 20 }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, color: "#1a1a2e", marginBottom: 14 }}>차량별 수익</h3>
        {bikeRevenue.map((b, i) => (
          <div key={b.name} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: "#888", width: 18, textAlign: "center" }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: "#1a1a2e" }}>{b.name}</span>
                <span style={{ fontWeight: 700, fontSize: 13 }}>{toKRW(b.total)}</span>
              </div>
              <div style={{ height: 5, background: "#f0f0f0", borderRadius: 3 }}><div style={{ height: "100%", background: "#1a1a2e", borderRadius: 3, width: `${(b.total / (bikeRevenue[0]?.total || 1)) * 100}%` }} /></div>
            </div>
            <div style={{ fontSize: 11, color: "#888", minWidth: 32 }}>{b.count}건</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 메인 앱 ──────────────────────────────────────────────────
const TABS = [
  { id: "dashboard", label: "대시보드", icon: "📊" },
  { id: "bikes", label: "차량 관리", icon: "🏍️" },
  { id: "rentals", label: "대여 관리", icon: "🔑" },
  { id: "customers", label: "고객 관리", icon: "👥" },
  { id: "maintenance", label: "정비 이력", icon: "🔧" },
  { id: "stats", label: "매출 통계", icon: "💰" },
];

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [bikes, setBikes] = useState(INIT_BIKES);
  const [customers, setCustomers] = useState(INIT_CUSTOMERS);
  const [rentals, setRentals] = useState(INIT_RENTALS);
  const [maintenance, setMaintenance] = useState(INIT_MAINTENANCE);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f4f6fb", fontFamily: "Pretendard, Apple SD Gothic Neo, sans-serif" }}>
      <div style={{ width: sidebarOpen ? 220 : 64, background: "#1a1a2e", transition: "width 0.2s", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: sidebarOpen ? "22px 18px 18px" : "22px 12px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {sidebarOpen && <div><div style={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>🏍️ MotoRent</div><div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>렌트 관리 시스템</div></div>}
          <button onClick={() => setSidebarOpen(p => !p)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer", fontSize: 16, padding: 0 }}>{sidebarOpen ? "◀" : "▶"}</button>
        </div>
        <nav style={{ flex: 1, padding: "10px 0" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: sidebarOpen ? "11px 18px" : "11px", background: tab === t.id ? "rgba(255,255,255,0.12)" : "none", border: "none", cursor: "pointer", borderLeft: tab === t.id ? "3px solid #7c8cf8" : "3px solid transparent", color: tab === t.id ? "#fff" : "rgba(255,255,255,0.55)", fontWeight: tab === t.id ? 700 : 400, fontSize: 13, textAlign: "left", transition: "all 0.15s" }}>
              <span style={{ fontSize: 17, flexShrink: 0 }}>{t.icon}</span>
              {sidebarOpen && t.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "14px", borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: 10, color: "rgba(255,255,255,0.3)", textAlign: "center" }}>
          {sidebarOpen ? `차량 ${bikes.length}대 · 고객 ${customers.length}명` : ""}
        </div>
      </div>
      <div style={{ flex: 1, padding: 28, overflowY: "auto" }}>
        {tab === "dashboard" && <Dashboard bikes={bikes} customers={customers} rentals={rentals} maintenance={maintenance} />}
        {tab === "bikes" && <BikeManager bikes={bikes} setBikes={setBikes} />}
        {tab === "rentals" && <RentalManager rentals={rentals} setRentals={setRentals} bikes={bikes} setBikes={setBikes} customers={customers} />}
        {tab === "customers" && <CustomerManager customers={customers} setCustomers={setCustomers} rentals={rentals} />}
        {tab === "maintenance" && <MaintenanceManager maintenance={maintenance} setMaintenance={setMaintenance} bikes={bikes} />}
        {tab === "stats" && <RevenueStats rentals={rentals} bikes={bikes} />}
      </div>
    </div>
  );
}