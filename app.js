/* नमूना मेडिकल स्टोर — app.js
   कॉन्फ़िग से पूरा पेज भरता है। कोई लाइब्रेरी नहीं, कोई API नहीं। */

(function () {
  const C = CONFIG;
  const $ = (id) => document.getElementById(id);
  const waLink = (text) => "https://wa.me/" + C.shop.whatsapp + "?text=" + encodeURIComponent(text);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- हेडर ---------- */
  $("shopName").textContent = C.shop.name;
  $("shopTagline").textContent = C.shop.tagline;
  $("shopBadge").textContent = C.shop.badge;
  document.title = C.shop.name + " — " + C.shop.badge + " (डेमो)";

  const tel = "tel:+91" + C.shop.phone;
  ["callBtn", "sbCall"].forEach((id) => $(id).href = tel);
  ["waBtn", "sbWa"].forEach((id) => $(id).href = waLink("नमस्ते, " + C.shop.name + " से दवा के बारे में पूछना है।"));

  /* ---------- लाइसेंस ---------- */
  $("licNo").textContent = C.licence.number;
  $("licType").textContent = C.licence.type;
  $("licHolder").textContent = C.licence.holderName;
  $("licAddr").textContent = C.licence.holderAddress;
  $("phName").textContent = C.licence.pharmacistName;
  $("phReg").textContent = C.licence.pharmacistRegNo;
  $("licValid").textContent = C.licence.validTill;
  $("licIssuer").textContent = C.licence.issuedBy;

  /* ---------- खुला/बंद ---------- */
  const mins = (hhmm) => { const p = hhmm.split(":"); return +p[0] * 60 + +p[1]; };
  function statusNow() {
    const now = new Date();
    const m = now.getHours() * 60 + now.getMinutes();
    const o = mins(C.hours.open), c = mins(C.hours.close);
    const ls = mins(C.hours.lunchStart), le = mins(C.hours.lunchEnd);
    if (now.getDay() === 0) return { open: false, text: "आज रविवार — दुकान बंद है" };
    if (m < o) return { open: false, text: "अभी बंद है · आज " + C.hours.open + " बजे खुलेगा" };
    if (m >= c) return { open: false, text: "अभी बंद है · कल सुबह " + C.hours.open + " बजे खुलेगा" };
    if (m >= ls && m < le) return { open: false, text: "लंच ब्रेक · " + C.hours.lunchEnd + " बजे खुलेगा", lunch: true };
    return { open: true, text: "अभी खुला है · " + C.hours.close + " बजे तक" };
  }
  const st = statusNow();
  const stEl = $("openStatus");
  stEl.textContent = st.text;
  stEl.classList.add(st.open ? "is-open" : "is-closed");

  /* ---------- दवा सूची ---------- */
  const catLabel = { in: "उपलब्ध", low: "सीमित", out: "खत्म" };
  const meds = C.medicines;
  const cats = ["सभी"].concat([...new Set(meds.map((x) => x.cat))]);
  let activeCat = "सभी";

  const chips = $("chips");
  cats.forEach((cat) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (cat === activeCat ? " on" : "");
    b.textContent = cat;
    b.onclick = () => { activeCat = cat; [...chips.children].forEach((x) => x.classList.toggle("on", x.textContent === cat)); render(); };
    chips.appendChild(b);
  });

  function render() {
    const q = ($("searchInput").value || "").trim().toLowerCase();
    const list = meds.filter((x) => {
      const catOk = activeCat === "सभी" || x.cat === activeCat;
      const hay = (x.name + " " + x.brand + " " + x.work + " " + x.cat).toLowerCase();
      return catOk && (!q || hay.indexOf(q) > -1);
    });
    $("medList").innerHTML = list.map((x) => `
      <li class="med">
        <div class="med-main">
          <p class="med-name">${esc(x.name)}</p>
          <p class="med-sub">${esc(x.work)} · ${esc(x.pack)}</p>
        </div>
        <div class="med-side">
          <span class="price">${esc(x.price)}</span>
          <span class="stock stock-${x.stock}">${catLabel[x.stock]}</span>
        </div>
      </li>`).join("");
    $("emptyMsg").hidden = list.length > 0;
    $("stockCount").textContent = list.length + " दवाएँ";
  }
  $("searchInput").addEventListener("input", render);
  render();

  $("waAsk").href = waLink(C.messages.whatsappAsk);

  /* ---------- साप्ताहिक स्टॉक ---------- */
  const d = new Date();
  $("weeklyDate").textContent = "अंतिम अपडेट: " + d.toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" }) + " · " + C.weekly.note;
  $("weekList").innerHTML = C.weekly.items.map((w) => `
    <li class="week">
      <span class="week-item">${esc(w.item)}</span>
      <span class="week-side"><span class="price">${esc(w.price)}</span><span class="week-tag">${esc(w.tag)}</span></span>
    </li>`).join("");

  /* ---------- होम डिलीवरी ---------- */
  $("delivGrid").innerHTML = C.delivery.items.map((x) => `
    <div class="deliv"><span class="deliv-label">${esc(x.label)}</span><span class="deliv-value">${esc(x.value)}</span></div>`).join("");
  $("delivSteps").innerHTML = C.delivery.steps.map((s) => `<li>${esc(s)}</li>`).join("");

  /* ---------- पर्चा (prescription) ---------- */
  const rxInput = $("rxInput"), rxSend = $("rxSend"), rxPrev = $("rxPreview"), rxImg = $("rxImg");
  rxInput.addEventListener("change", () => {
    const f = rxInput.files && rxInput.files[0];
    if (!f) return;
    rxImg.src = URL.createObjectURL(f);
    rxPrev.hidden = false;
    $("rxName").textContent = f.name + " · " + Math.round(f.size / 1024) + " KB";
    rxSend.href = waLink(C.messages.whatsappRx);
    rxSend.setAttribute("aria-disabled", "false");
    rxSend.classList.add("is-ready");
    rxSend.textContent = "WhatsApp खोलें और फोटो भेजें";
  });
  rxSend.addEventListener("click", (e) => {
    if (rxSend.getAttribute("aria-disabled") === "true") {
      e.preventDefault();
      rxInput.click();
    }
  });

  /* ---------- समय ---------- */
  $("hoursTable").innerHTML = C.hours.rows.map((r) => `
    <tr><th>${esc(r.day)}</th><td>${esc(r.time)}</td></tr>`).join("") +
    `<tr><th>लंच ब्रेक</th><td>${esc(C.hours.lunchNote.replace("लंच ब्रेक: ", ""))}</td></tr>`;
  $("sundayNote").textContent = C.hours.sundayNote;

  /* ---------- पता व नक्शा (OpenStreetMap tiles — कोई key नहीं) ---------- */
  $("shopAddr").textContent = C.shop.address;
  const { lat, lon } = C.shop.map;
  const osmUrl = "https://www.openstreetmap.org/?mlat=" + lat + "&mlon=" + lon + "#map=17/" + lat + "/" + lon;
  $("dirBtn").href = osmUrl;
  $("mapBox").href = osmUrl;

  function drawMap() {
    const box = $("mapCanvas");
    const W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    const z = C.shop.map.zoom || 16, T = 256, n = Math.pow(2, z);
    const rad = lat * Math.PI / 180;
    const cx = (lon + 180) / 360 * n * T;
    const cy = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * n * T;
    const left = cx - W / 2, top = cy - H / 2;
    const tx0 = Math.floor(left / T), ty0 = Math.floor(top / T);
    const tx1 = Math.floor((left + W) / T), ty1 = Math.floor((top + H) / T);
    let html = "";
    for (let tx = tx0; tx <= tx1; tx++) {
      for (let ty = ty0; ty <= ty1; ty++) {
        if (ty < 0 || ty >= n) continue;
        const x = ((tx % n) + n) % n;
        html += '<img loading="eager" alt="" src="https://tile.openstreetmap.org/' + z + "/" + x + "/" + ty + '.png" style="left:' + (tx * T - left) + "px;top:" + (ty * T - top) + 'px">';
      }
    }
    box.innerHTML = html;
  }
  drawMap();
  window.addEventListener("resize", () => { clearTimeout(window.__mt); window.__mt = setTimeout(drawMap, 250); });

  $("year").textContent = d.getFullYear();
})();
