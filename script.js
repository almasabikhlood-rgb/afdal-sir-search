let PRODUCT = { name: "جاري التحميل...", type: "", size: "" };
let OFFERS = [];
let lowest = 0;
let sortKey = "price";

const ICONS = {
  star: '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
};

function fmt(n) { return n ? n.toLocaleString("ar-EG") : "0"; }

// دالة لجلب البيانات الحقيقية من السيرفر بشكل مستمر
async function fetchLiveData() {
  try {
    const response = await fetch('/api/receive-offers');
    const data = await response.json();
    
    if (data.offers && data.offers.length > 0) {
      PRODUCT = data.product || PRODUCT;
      OFFERS = data.offers;
      lowest = Math.min(...OFFERS.map(o => o.price));
      render();
    } else {
      document.getElementById("offers").innerHTML = "<p class='loading'>في انتظار عروض التجار حالياً...</p>";
    }
  } catch (error) {
    console.error("خطأ في جلب البيانات:", error);
  }
}

function render() {
  // تحديث بيانات المنتج في الأعلى ديناميكياً
  const prodNameEl = document.getElementById("product-name");
  if (prodNameEl) prodNameEl.textContent = `${PRODUCT.name} - ${PRODUCT.type}`;

  document.getElementById("count").textContent = OFFERS.length;
  document.getElementById("lowest-price").textContent = fmt(lowest);

  const sorted = [...OFFERS].sort((a, b) =>
    sortKey === "price" ? a.price - b.price : a.distanceKm - b.distanceKm
  );

  const container = document.getElementById("offers");
  container.innerHTML = sorted.map((o, idx) => {
    const isBest = o.price === lowest;
    const waMsg = encodeURIComponent(
      `السلام عليكم، أرغب بطلب ${PRODUCT.name} ${PRODUCT.type} ${PRODUCT.size} بسعر ${fmt(o.price)} ريال.`
    );
    return `
      <article class="card ${isBest ? "best" : ""}">
        ${isBest ? '<div class="best-strip"></div>' : ""}
        <header class="card-head">
          <div class="shop-row">
            <div class="rank">#${idx + 1}</div>
            <div style="min-width:0">
              <h3 class="shop-name">${o.shop}</h3>
              <div class="meta">
                ${ICONS.star}
                <b>${o.rating || 5.0}</b>
                <span>(${o.reviews || 0})</span>
                ${o.badge ? `<span class="badge">${ICONS.shield}${o.badge}</span>` : ""}
              </div>
            </div>
          </div>
          <div class="price-block">
            <p class="price-label">السعر</p>
            <p class="price">${fmt(o.price)}</p>
            <p class="price-sub">ريال يمني</p>
          </div>
        </header>
        <div class="divider"></div>
        <div class="info-grid">
          <div class="info ${o.statusTone === "live" ? "live" : ""}">
            ${ICONS.clock}
            <p>
              <span class="lbl">التوفر</span><br>
              <span class="val">${o.status || "متوفر"}</span>
            </p>
          </div>
          <div class="info">
            ${ICONS.pin}
            <p>
              <span class="lbl">الموقع</span><br>
              <span class="val">${o.location || "صنعاء"}</span><br>
              ${o.distanceKm ? `<span class="dist">يبعد ${o.distanceKm} كم</span>` : ""}
            </p>
          </div>
        </div>
        <div class="actions">
          <a class="wa-btn" target="_blank" rel="noopener noreferrer"
             href="https://wa.me/${o.whatsapp}?text=${waMsg}">
            ${ICONS.whatsapp}<span>تواصل عبر واتساب</span>
          </a>
          <a class="call-btn" href="tel:${o.phone}" aria-label="اتصال هاتفي">
            ${ICONS.phone}
          </a>
        </div>
      </article>
    `;
  }).join("");
}

document.querySelectorAll(".pill").forEach(btn => {
  btn.addEventListener("click", () => {
    sortKey = btn.dataset.sort;
    document.querySelectorAll(".pill").forEach(p => p.classList.toggle("active", p === btn));
    render();
  });
});

// التعديل الجديد: تشغيل جلب البيانات فوراً وتكرارها تلقائياً كل 5 ثوانٍ
fetchLiveData(); 
setInterval(fetchLiveData, 5000);
