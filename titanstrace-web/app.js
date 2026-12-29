// TitansTrace — Arayüz Kontrolcüsü (Vercel Statik Web Sürümü)
(function () {
  const state = {
    history: [],
    currentResult: null,
    activeFile: null, // { name, size, arrayBuffer }
  };

  const els = {
    specSelect: document.getElementById("specSelect"),
    specMini: document.getElementById("specMini"),
    specTableBody: document.getElementById("specTableBody"),
    dropzone: document.getElementById("dropzone"),
    fileInput: document.getElementById("fileInput"),
    activeFileBox: document.getElementById("activeFileBox"),
    warningBox: document.getElementById("warningBox"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    demoPassBtn: document.getElementById("demoPassBtn"),
    demoFailBtn: document.getElementById("demoFailBtn"),
    kpiTotal: document.getElementById("kpiTotal"),
    kpiRate: document.getElementById("kpiRate"),
    kpiRateNote: document.getElementById("kpiRateNote"),
    kpiReject: document.getElementById("kpiReject"),
    kpiRejectCard: document.getElementById("kpiRejectCard"),
    outputEmpty: document.getElementById("outputEmpty"),
    outputContent: document.getElementById("outputContent"),
    sbGenSpec: document.getElementById("sbGenSpec"),
    sbGenScenario: document.getElementById("sbGenScenario"),
    sbDownloadBtn: document.getElementById("sbDownloadBtn"),
    histList: document.getElementById("histList"),
    clearHistBtn: document.getElementById("clearHistBtn"),
  };

  function esc(val) {
    return String(val ?? "—")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showWarning(msg) {
    if (!msg) {
      els.warningBox.classList.add("hidden");
      els.warningBox.textContent = "";
      return;
    }
    els.warningBox.textContent = msg;
    els.warningBox.classList.remove("hidden");
  }

  function updateSpecInfo() {
    const spec = window.TT_SPECS[els.specSelect.value];
    const chemCount = spec.parameters.filter((p) => p.category === "Kimyasal").length;
    const mechCount = spec.parameters.filter((p) => p.category === "Mekanik").length;
    els.specMini.innerHTML =
      `<strong>Referans:</strong> ${esc(spec.standard_ref)}<br>` +
      `<strong>Malzeme Grubu:</strong> ${esc(spec.material_group)}<br>` +
      `<strong>Denetlenen Parametreler:</strong> ${chemCount} kimyasal, ${mechCount} mekanik test`;

    els.specTableBody.innerHTML = spec.parameters
      .map(
        (p) =>
          `<tr><td>${esc(p.name)}</td><td>${esc(p.category)}</td><td>${esc(
            window.TT_PARSER.formatRange(p)
          )}</td></tr>`
      )
      .join("");
  }

  function updateSidebarDownload() {
    // Buton tıklandığında client-side jsPDF ile canlı PDF üretip indirir
  }

  function updateKpisAndHistory() {
    const total = state.history.length;
    const passed = state.history.filter((h) => h.status === "UYGUN").length;
    const rejected = state.history.filter((h) => h.status === "UYGUN_DEGIL").length;

    els.kpiTotal.textContent = String(total);
    els.kpiRate.textContent =
      total > 0 ? `%${((passed / total) * 100).toFixed(1).replace(".", ",")}` : "—";
    els.kpiRateNote.textContent = `Kabul edilen sertifika yüzdesi (${passed}/${total})`;
    els.kpiReject.textContent = String(rejected);
    els.kpiReject.classList.toggle("alert-text", rejected > 0);
    els.kpiRejectCard.classList.toggle("alert", rejected > 0);

    if (total === 0) {
      els.histList.innerHTML =
        '<p class="sb-caption">Henüz bu oturumda incelenen bir sertifika bulunmuyor.</p>';
      els.clearHistBtn.classList.add("hidden");
      return;
    }

    els.clearHistBtn.classList.remove("hidden");
    els.histList.innerHTML = state.history
      .slice(0, 6)
      .map((item) => {
        const cls =
          item.status === "UYGUN"
            ? "hist-pass"
            : item.status === "UYGUN_DEGIL"
            ? "hist-fail"
            : "hist-warn";
        const tag =
          item.status === "UYGUN"
            ? "KABUL"
            : item.status === "UYGUN_DEGIL"
            ? "RET"
            : "EKSİK";
        return `
          <div class="hist-row ${cls}">
            <div class="hist-top"><strong>${esc(item.heat_no)}</strong><span>${tag}</span></div>
            <div class="hist-meta">${esc(item.spec_key.split(" - ")[0])} • ${esc(item.timestamp)}</div>
          </div>`;
      })
      .join("");
  }

  function renderResult(result) {
    if (!result) {
      els.outputEmpty.classList.remove("hidden");
      els.outputContent.classList.add("hidden");
      els.outputContent.innerHTML = "";
      return;
    }

    els.outputEmpty.classList.add("hidden");
    els.outputContent.classList.remove("hidden");

    const vCls =
      result.overall_status === "UYGUN"
        ? "tt-verdict tt-verdict-pass"
        : result.overall_status === "UYGUN_DEGIL"
        ? "tt-verdict tt-verdict-fail"
        : "tt-verdict tt-verdict-warn";

    const rowsHtml = result.rows
      .map((r) => {
        let trCls = "";
        let pill = '<span class="tt-status-pill pill-pass">Uygun</span>';
        if (r.durum === "Uygun Değil") {
          trCls = "row-fail";
          pill = '<span class="tt-status-pill pill-fail">Uygun Değil</span>';
        } else if (r.durum === "Eksik") {
          trCls = "row-miss";
          pill = '<span class="tt-status-pill pill-miss">Eksik</span>';
        }
        return `
          <tr class="${trCls}">
            <td><strong>${esc(r.parametre)}</strong></td>
            <td>${esc(r.sart)}</td>
            <td><strong>${esc(r.deger)}</strong></td>
            <td style="text-align:center;">${pill}</td>
          </tr>`;
      })
      .join("");

    let boxesHtml = "";
    if (result.deviations.length > 0) {
      boxesHtml += `
        <div class="tt-alert-box">
          <div class="tt-alert-title">Kritik Sapma / Uygunsuzluk Özeti (${result.deviations.length} Bulgu)</div>
          ${result.deviations.map((d) => `<div class="tt-alert-item">• ${esc(d)}</div>`).join("")}
          <div class="tt-alert-item" style="margin-top:8px; font-weight:700;">
            Önerilen Aksiyon: Malzemeyi giriş kalite kontrol karantinasına alınız ve tedarikçiye EN 10204 3.1 uygunsuzluk bildirimi (NCR) açınız.
          </div>
        </div>`;
    }
    if (result.missing.length > 0) {
      boxesHtml += `
        <div class="tt-warn-box">
          <div class="tt-warn-title">Eksik Parametre Uyarısı (${result.missing.length} Alan)</div>
          ${result.missing.map((m) => `<div class="tt-warn-item">• ${esc(m)}</div>`).join("")}
          <div class="tt-warn-item" style="margin-top:6px; font-weight:700;">
            Önerilen Aksiyon: PDF metin katmanını ve orijinal laboratuvar eklerini manuel olarak doğrulayınız.
          </div>
        </div>`;
    }
    if (result.deviations.length === 0 && result.missing.length === 0) {
      boxesHtml += `
        <div class="tt-ok-box">
          <div class="tt-ok-title">Tolerans Doğrulaması Başarılı</div>
          <div class="tt-ok-item">
            Tüm kimyasal bileşim ve mekanik test değerleri (${result.passedCount}/${result.totalCount} parametre),
            <strong>${esc(result.spec_key)}</strong> sipariş şartnamesi limitleri dahilindedir.
            Parti (<strong>${esc(result.metadata.heat_no)}</strong>) üretime sevk için uygundur.
          </div>
        </div>`;
    }

    const traceRows = Object.entries(result.audit_trace || {})
      .map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`)
      .join("");

    els.outputContent.innerHTML = `
      <div class="${vCls}">
        <div>
          <div class="tt-verdict-title">${esc(result.overall_label)}</div>
          <div class="tt-verdict-sub">
            Şartname: <strong>${esc(result.spec_key)}</strong> (${esc(result.standard_ref)}) &bull; Kaynak: ${esc(result.source_name)}
          </div>
        </div>
        <div class="tt-verdict-stats">
          Uygun: ${result.passedCount}/${result.totalCount}<br>
          Sapma: ${result.failedCount} &bull; Eksik: ${result.missingCount}
        </div>
      </div>

      <div class="tt-meta-grid">
        <div class="tt-meta-badge">
          <div class="tt-meta-label">Şarj/Döküm No (Heat No)</div>
          <div class="tt-meta-val">${esc(result.metadata.heat_no)}</div>
        </div>
        <div class="tt-meta-badge">
          <div class="tt-meta-label">Üretici</div>
          <div class="tt-meta-val">${esc(result.metadata.manufacturer)}</div>
        </div>
        <div class="tt-meta-badge">
          <div class="tt-meta-label">Standart</div>
          <div class="tt-meta-val">${esc(result.metadata.standard)}</div>
        </div>
        <div class="tt-meta-badge">
          <div class="tt-meta-label">Sertifika Tarihi</div>
          <div class="tt-meta-val">${esc(result.metadata.cert_date)}</div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="tt-table">
          <thead>
            <tr>
              <th style="width:33%;">Parametre</th>
              <th style="width:27%;">Sipariş Şartı (Min–Max)</th>
              <th style="width:23%;">Sertifika Değeri (MTC)</th>
              <th style="width:17%; text-align:center;">Durum</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>

      ${boxesHtml}

      <div class="export-bar">
        <button id="csvExportBtn" type="button" class="btn btn-secondary">Doğrulama Raporu İndir (CSV)</button>
        <div class="export-meta">
          Sayfa sayısı: ${result.page_count} &bull; Çıkarılan izleme kaydı: ${Object.keys(result.audit_trace || {}).length}
        </div>
      </div>

      <details>
        <summary>Ham PDF Metni ve Regex İzleme Kaydı (Denetim İzi)</summary>
        <div class="details-body">
          ${
            traceRows
              ? `<div class="table-wrap"><table class="tt-table" style="font-size:0.74rem;"><thead><tr><th>Alan Kodu</th><th>Eşleşme Kaynağı</th></tr></thead><tbody>${traceRows}</tbody></table></div>`
              : ""
          }
          <textarea class="raw-textarea" readonly>${esc(result.raw_text || "(Demo modu yapılandırılmış veri kaydı üzerinden doğrulandı)")}</textarea>
        </div>
      </details>
    `;

    document.getElementById("csvExportBtn").addEventListener("click", () => {
      const csv = window.TT_PARSER.buildCsvString(result);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      const safeHeat = String(result.metadata.heat_no || "RAPOR").replace(/[^A-Za-z0-9\-_]/g, "_");
      a.href = URL.createObjectURL(blob);
      a.download = `TitansTrace_Dogrulama_${safeHeat}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
    });
  }

  function pushResult(result) {
    state.currentResult = result;
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    state.history.unshift({
      timestamp: ts,
      heat_no: result.metadata.heat_no || "Bulunamadı",
      spec_key: result.spec_key,
      status: result.overall_status,
    });
    updateKpisAndHistory();
    renderResult(result);
  }

  function runDemo(scenario) {
    showWarning("");
    const specKey = els.specSelect.value;
    const demo = window.TT_DEMO[specKey][scenario];
    const trace = {};
    for (const k of Object.keys(demo.metadata)) {
      trace[`meta:${k}`] = "Demo Modu: yerleşik EN 10204 3.1 sertifika kaydı";
    }
    for (const k of Object.keys(demo.chemistry)) {
      trace[`chem:${k}`] = `Demo Modu: %${k} = ${demo.chemistry[k]}`;
    }
    for (const k of Object.keys(demo.mechanical)) {
      trace[`mech:${k}`] = `Demo Modu: ${k} = ${demo.mechanical[k]}`;
    }
    const rawLines = [
      `EN 10204 3.1 MALZEME TEST SERTİFİKASI (DEMO — ${scenario === "pass" ? "UYGUN" : "SAPMA"})`,
      `Şarj/Döküm No (Heat No): ${demo.metadata.heat_no}`,
      `Üretici: ${demo.metadata.manufacturer}`,
      `Standart: ${demo.metadata.standard}`,
      `Sertifika Tarihi: ${demo.metadata.cert_date}`,
      "--- Kimyasal Bileşim (wt%) ---",
      ...Object.entries(demo.chemistry).map(([k, v]) => `%${k}: ${v}`),
      "--- Mekanik Testler ---",
      ...Object.entries(demo.mechanical).map(([k, v]) => `${k}: ${v}`),
    ];
    const tag = scenario === "pass" ? "UYGUN" : "SAPMALI";
    const shortSpec = specKey.split(" - ")[0].replace(/\s+/g, "_");
    const fname = `DEMO_${shortSpec}_${tag}_EN10204_3.1.pdf`;

    els.activeFileBox.innerHTML = `<strong>Aktif Belge (Demo Modu):</strong> ${esc(fname)}`;
    els.activeFileBox.classList.remove("hidden");

    const extracted = {
      metadata: { ...demo.metadata },
      chemistry: { ...demo.chemistry },
      mechanical: { ...demo.mechanical },
      raw_text: rawLines.join("\n"),
      audit_trace: trace,
      page_count: 1,
    };
    pushResult(window.TT_PARSER.validateCertificate(extracted, specKey, `Demo Modu (${fname})`));
  }

  async function handleFileSelect(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      showWarning("Lütfen yalnızca PDF formatında bir EN 10204 3.1 sertifikası yükleyin.");
      return;
    }
    showWarning("");
    const buf = await file.arrayBuffer();
    state.activeFile = { name: file.name, size: file.size, arrayBuffer: buf };
    els.activeFileBox.innerHTML = `<strong>Aktif Belge (Yüklenen PDF):</strong> ${esc(file.name)} (${(file.size / 1024).toFixed(1)} KB)`;
    els.activeFileBox.classList.remove("hidden");
  }

  // Olay Dinleyicileri
  els.specSelect.addEventListener("change", updateSpecInfo);
  els.sbGenSpec.addEventListener("change", updateSidebarDownload);
  els.sbGenScenario.addEventListener("change", updateSidebarDownload);
  els.sbDownloadBtn.addEventListener("click", () => {
    window.TT_PDF_GEN.downloadSampleMtcPdf(els.sbGenSpec.value, els.sbGenScenario.value);
  });

  els.dropzone.addEventListener("click", () => els.fileInput.click());
  els.dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    els.dropzone.classList.add("dragover");
  });
  els.dropzone.addEventListener("dragleave", () => els.dropzone.classList.remove("dragover"));
  els.dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    els.dropzone.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  });
  els.fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) handleFileSelect(e.target.files[0]);
  });

  els.analyzeBtn.addEventListener("click", async () => {
    if (!state.activeFile) {
      showWarning("Lütfen önce bir EN 10204 3.1 PDF sertifikası yükleyin veya aşağıdaki hızlı demo butonlarından birini seçin.");
      return;
    }
    showWarning("");
    els.analyzeBtn.disabled = true;
    els.analyzeBtn.textContent = "PDF Ayrıştırılıyor...";
    try {
      const { text, pageCount } = await window.TT_PARSER.extractTextFromPdfArrayBuffer(
        state.activeFile.arrayBuffer.slice(0)
      );
      const extracted = window.TT_PARSER.parseTextToCertificate(text, pageCount);
      pushResult(
        window.TT_PARSER.validateCertificate(extracted, els.specSelect.value, state.activeFile.name)
      );
    } catch (err) {
      showWarning(`PDF ayrıştırma hatası: ${err.message}`);
    } finally {
      els.analyzeBtn.disabled = false;
      els.analyzeBtn.textContent = "Sertifikayı Analiz Et ve Eşleştir";
    }
  });

  els.demoPassBtn.addEventListener("click", () => runDemo("pass"));
  els.demoFailBtn.addEventListener("click", () => runDemo("fail"));

  els.clearHistBtn.addEventListener("click", () => {
    state.history = [];
    state.currentResult = null;
    state.activeFile = null;
    els.activeFileBox.classList.add("hidden");
    showWarning("");
    updateKpisAndHistory();
    renderResult(null);
  });

  // İlk Kurulum
  Object.keys(window.TT_SPECS).forEach((key) => {
    const o1 = document.createElement("option");
    o1.value = key;
    o1.textContent = key;
    els.specSelect.appendChild(o1);

    const o2 = document.createElement("option");
    o2.value = key;
    o2.textContent = key;
    els.sbGenSpec.appendChild(o2);
  });

  updateSpecInfo();
  updateSidebarDownload();
  updateKpisAndHistory();
})();
