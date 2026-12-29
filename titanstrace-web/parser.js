// TitansTrace — Deterministik İstemci Taraflı EN 10204 3.1 PDF Ayrıştırıcı ve Doğrulama Motoru
// Harici yapay zeka API'si veya sunucu çağrısı yoktur.

(function () {
  function toFloat(raw) {
    if (raw === null || raw === undefined) return null;
    let cleaned = String(raw).trim().replace(/\s+/g, "").replace(/%/g, "").replace(/^[<>≤≥]+/, "");
    if (cleaned.includes(",") && cleaned.includes(".")) {
      cleaned = cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")
        ? cleaned.replace(/\./g, "").replace(",", ".")
        : cleaned.replace(/,/g, "");
    } else if (cleaned.includes(",")) {
      cleaned = cleaned.replace(",", ".");
    }
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }

  function formatRange(p) {
    if (p.min !== null && p.max !== null) {
      return `${p.min.toFixed(p.decimals)} – ${p.max.toFixed(p.decimals)} ${p.unit}`;
    }
    if (p.min !== null) return `≥ ${p.min.toFixed(p.decimals)} ${p.unit}`;
    if (p.max !== null) return `≤ ${p.max.toFixed(p.decimals)} ${p.unit}`;
    return "Bilgi Amaçlı";
  }

  async function extractTextFromPdfArrayBuffer(arrayBuffer) {
    if (!window.pdfjsLib) {
      throw new Error("PDF ayrıştırıcı kütüphanesi (PDF.js) yüklenemedi. Lütfen internet bağlantınızı kontrol edip sayfayı yenileyin.");
    }
    const doc = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const tc = await page.getTextContent();
      // Aynı satırdaki metinleri Y koordinatına göre birleştir
      const lines = new Map();
      for (const item of tc.items) {
        if (!item.str || !item.str.trim()) continue;
        const y = Math.round(item.transform[5] / 3) * 3;
        if (!lines.has(y)) lines.set(y, []);
        lines.get(y).push({ x: item.transform[4], str: item.str });
      }
      const sortedYs = Array.from(lines.keys()).sort((a, b) => b - a);
      const pageLines = sortedYs.map((y) =>
        lines.get(y).sort((a, b) => a.x - b.x).map((it) => it.str).join(" ")
      );
      pages.push(pageLines.join("\n"));
    }
    return { text: pages.join("\n"), pageCount: doc.numPages };
  }

  function extractMetadata(text, trace) {
    const meta = {
      heat_no: "Bulunamadı",
      manufacturer: "Bulunamadı",
      standard: "Bulunamadı",
      cert_date: "Bulunamadı",
    };

    const patterns = {
      heat_no: [
        /(?:Şarj\s*\/?\s*Döküm\s*No|Sark\s*\/?\s*Dokum\s*No|Heat\s*(?:No|Number|#)|Cast\s*No|Melt\s*No|Batch\s*No)(?:\s*\([^)]*\))?\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-/]{3,24})/i,
      ],
      cert_date: [
        /(?:Sertifika\s*Tarihi|Tarih|Issue\s*Date|Date)\s*[:\-]?\s*(\d{2}[./\-]\d{2}[./\-]\d{4}|\d{4}[./\-]\d{2}[./\-]\d{2})/i,
      ],
      manufacturer: [
        /(?:Üretici\s*\/\s*Manufacturer|Üretici|Uretici|Manufacturer|Supplier|Mill\s*Name)\s*[:\-]\s*([^\n|]{3,65})/i,
        /(?:Üretici\s*\/\s*Manufacturer|Üretici|Manufacturer)\s+([A-ZÇĞİÖŞÜ][^\n|]{4,58}?)(?=\s+(?:Sertifika|Date|Tarih|Lot|Sipariş|PO|Heat|$))/i,
      ],
      standard: [
        /(?:Standart|Standard|Specification|Spec\.?)\s*[:\-]?\s*(EN\s*10204[^\n|]{0,55}|AMS\s*\d+[^\n|]{0,45}|ASTM\s*[A-Z]\d+[^\n|]{0,45})/i,
        /(EN\s*10204\s*3\.1(?:\s*\/\s*(?:AMS|ASTM|EN)\s*[A-Z0-9.\-\s()]{2,35})*)/i,
      ],
    };

    for (const [key, list] of Object.entries(patterns)) {
      for (const re of list) {
        const m = text.match(re);
        if (m && m[1]) {
          let val = m[1].replace(/\s+/g, " ").replace(/^[ :|\t\-]+|[ :|\t\-]+$/g, "");
          if (key === "manufacturer") {
            val = val.split(/\s+(?:Sertifika\s*Tarihi|SERTİFİKA\s*NO|Tarih|Issue\s*Date|Lot\s*\/|Sipariş\s*No)\b/i)[0].trim();
          }
          if (key === "standard") {
            val = val.split(/\s+(?:Sipariş\s*No|PO\s*No|Lot\s*\/|Referans)\b/i)[0].trim();
          }
          if (val) {
            meta[key] = val;
            trace[`meta:${key}`] = `Regex eşleşmesi: '${m[0].trim().slice(0, 90)}'`;
            break;
          }
        }
      }
    }
    return meta;
  }

  const ELEMENT_PATTERNS = {
    Al: ["Alüminyum\\s+%?Al", "Aluminyum\\s+%?Al", "Aluminum\\s+%?Al", "%Al\\b", "\\bAl\\s*\\(%\\)"],
    V:  ["Vanadyum\\s+%?V", "Vanadium\\s+%?V", "%V\\b", "\\bV\\s*\\(%\\)"],
    Fe: ["Demir\\s+%?Fe", "Iron\\s+%?Fe", "%Fe\\b", "\\bFe\\s*\\(%\\)"],
    C:  ["Karbon\\s+%?C", "Carbon\\s+%?C", "%C\\b", "\\bC\\s*\\(%\\)"],
    O:  ["Oksijen\\s+%?O", "Oxygen\\s+%?O", "%O\\b", "\\bO\\s*\\(%\\)"],
    N:  ["Azot\\s+%?N", "Nitrogen\\s+%?N", "%N\\b", "\\bN\\s*\\(%\\)"],
    H:  ["Hidrojen\\s+%?H", "Hydrogen\\s+%?H", "%H\\b", "\\bH\\s*\\(%\\)"],
    Ni: ["Nikel\\s+%?Ni", "Nickel\\s+%?Ni", "%Ni\\b", "\\bNi\\s*\\(%\\)"],
    Cr: ["Krom\\s+%?Cr", "Chromium\\s+%?Cr", "%Cr\\b", "\\bCr\\s*\\(%\\)"],
    Nb: ["Niyobyum\\s*\\+?\\s*Ta\\s+%?Nb", "Niobium\\s*\\+?\\s*Ta\\s+%?Nb", "Nb\\s*\\+\\s*Ta", "%Nb\\b", "\\bNb\\s*\\(%\\)"],
    Mo: ["Molibden\\s+%?Mo", "Molybdenum\\s+%?Mo", "%Mo\\b", "\\bMo\\s*\\(%\\)"],
    Ti: ["Titanyum\\s+%?Ti", "Titanium\\s+%?Ti", "%Ti\\b", "\\bTi\\s*\\(%\\)"],
    Mn: ["Mangan\\s+%?Mn", "Manganese\\s+%?Mn", "%Mn\\b", "\\bMn\\s*\\(%\\)"],
    Si: ["Silisyum\\s+%?Si", "Silicon\\s+%?Si", "%Si\\b", "\\bSi\\s*\\(%\\)"],
    P:  ["Fosfor\\s+%?P", "Phosphorus\\s+%?P", "%P\\b", "\\bP\\s*\\(%\\)"],
    S:  ["Kükürt\\s+%?S", "Kukurt\\s+%?S", "Sulfur\\s+%?S", "%S\\b", "\\bS\\s*\\(%\\)"],
  };

  const MECH_PATTERNS = {
    "Rp0.2": [
      /(?:Akma\s*Dayanımı|Akma\s*Dayanimi|Yield\s*Strength|0[.,]2\s*%?\s*Proof\s*(?:Stress|Strength)?|Proof\s*Strength)(?:\s*\([^)]*\))?(?:\s*(?:Rp\s*0[.,]2|YS))?\s*[:\-]?\s*(\d{2,4}(?:[.,]\d{1,2})?)/i,
      /\bRp\s*0[.,]2\s*[:=\-]?\s*(\d{2,4}(?:[.,]\d{1,2})?)/i,
      /\bYS\s*[:=\-]?\s*(\d{2,4}(?:[.,]\d{1,2})?)/i,
    ],
    Rm: [
      /(?:Çekme\s*Dayanımı|Cekme\s*Dayanimi|Tensile\s*Strength|Ultimate\s*Tensile\s*Strength)(?:\s*\([^)]*\))?(?:\s*(?:Rm|UTS|TS))?\s*[:\-]?\s*(\d{2,4}(?:[.,]\d{1,2})?)/i,
      /\bRm\s*[:=\-]?\s*(\d{2,4}(?:[.,]\d{1,2})?)/i,
      /\bUTS\s*[:=\-]?\s*(\d{2,4}(?:[.,]\d{1,2})?)/i,
    ],
    Elongation: [
      /(?:Uzama|Elongation)(?:\s*\([^)]*\))?(?:\s*(?:A\d{0,2}|%))?\s*[:\-]?\s*(\d{1,2}(?:[.,]\d{1,2})?)\s*%?/i,
      /\bA(?:50|5|4D)?\s*[:=\-]?\s*(\d{1,2}(?:[.,]\d{1,2})?)\s*%/i,
    ],
    RA: [
      /(?:Kesit\s*Daralması|Kesit\s*Daralmasi|Reduction\s*of\s*Area)(?:\s*\([^)]*\))?(?:\s*(?:Z|%))?\s*[:\-]?\s*(\d{1,2}(?:[.,]\d{1,2})?)\s*%?/i,
      /\bRA\s*[:=\-]?\s*(\d{1,2}(?:[.,]\d{1,2})?)\s*%/i,
      /\bZ\s*[:=\-]?\s*(\d{1,2}(?:[.,]\d{1,2})?)\s*%/i,
    ],
  };

  function parseTextToCertificate(text, pageCount = 1) {
    const trace = {};
    const metadata = extractMetadata(text, trace);
    const chemistry = {};
    const mechanical = {};

    const numPat = "[:=\\-\\s]{1,6}([<>≤≥]?\\s*\\d{1,2}(?:[.,]\\d{1,4})?)(?=\\s*(?:%|\\b))";
    for (const [sym, labelPats] of Object.entries(ELEMENT_PATTERNS)) {
      for (const lp of labelPats) {
        const re = new RegExp(lp + numPat, "i");
        const m = text.match(re);
        if (m && m[1]) {
          const val = toFloat(m[1]);
          if (val !== null && val >= 0 && val <= 100) {
            chemistry[sym] = val;
            trace[`chem:${sym}`] = `Regex eşleşmesi: '${m[0].trim()}'`;
            break;
          }
        }
      }
    }

    // Satır içi "Al: 6.18%" yedek yakalama
    const inlineRe = /(?<![A-Za-z0-9])(Al|Fe|Nb|Mo|Ni|Cr|Ti|Mn|Si|V|C|O|N|H|P|S)\s*[:=]\s*([<>≤≥]?\s*\d{1,2}(?:[.,]\d{1,4})?)\s*%?/g;
    let match;
    while ((match = inlineRe.exec(text)) !== null) {
      const sym = match[1];
      if (sym in chemistry) continue;
      const prefix = text.slice(Math.max(0, match.index - 3), match.index);
      if (sym === "C" && (prefix.includes("°") || /\d\s*$/.test(prefix))) continue;
      const val = toFloat(match[2]);
      if (val !== null && val >= 0 && val <= 100) {
        chemistry[sym] = val;
        trace[`chem:${sym}`] = `Satır içi eşleşme: '${match[0].trim()}'`;
      }
    }

    for (const [key, pats] of Object.entries(MECH_PATTERNS)) {
      for (const re of pats) {
        const m = text.match(re);
        if (m && m[1]) {
          const val = toFloat(m[1]);
          if (val === null) continue;
          if ((key === "Rp0.2" || key === "Rm") && (val < 50 || val > 3000)) continue;
          if ((key === "Elongation" || key === "RA") && (val < 1 || val > 95)) continue;
          mechanical[key] = val;
          trace[`mech:${key}`] = `Regex eşleşmesi: '${m[0].trim()}'`;
          break;
        }
      }
    }

    return { metadata, chemistry, mechanical, raw_text: text, audit_trace: trace, page_count: pageCount };
  }

  function validateCertificate(extracted, specKey, sourceName) {
    const spec = window.TT_SPECS[specKey];
    const rows = [];
    const deviations = [];
    const missing = [];
    let passedCount = 0;
    let failedCount = 0;
    let missingCount = 0;

    for (const p of spec.parameters) {
      const map = p.category === "Kimyasal" ? extracted.chemistry : extracted.mechanical;
      const actual = Object.prototype.hasOwnProperty.call(map, p.code) ? map[p.code] : null;
      const traceKey = `${p.category === "Kimyasal" ? "chem" : "mech"}:${p.code}`;
      const traceNote = extracted.audit_trace[traceKey] || "PDF içinde eşleşme bulunamadı";

      let status = "Uygun";
      let deltaText = "Tolerans dahilinde";
      if (actual === null || actual === undefined) {
        status = "Eksik";
        missingCount++;
        deltaText = "—";
        missing.push(`${p.name} parametresi sertifikada tespit edilemedi (Beklenen: ${formatRange(p)}).`);
      } else if (p.min !== null && actual < p.min - 1e-9) {
        status = "Uygun Değil";
        failedCount++;
        const diff = p.min - actual;
        deltaText = `-${diff.toFixed(p.decimals)} ${p.unit} (Alt sınır altı)`;
        deviations.push(
          `${p.name}: Ölçülen değer ${actual.toFixed(p.decimals)} ${p.unit}, minimum şart olan ${p.min.toFixed(p.decimals)} ${p.unit} değerinin ${diff.toFixed(p.decimals)} ${p.unit} ALTINDADIR.`
        );
      } else if (p.max !== null && actual > p.max + 1e-9) {
        status = "Uygun Değil";
        failedCount++;
        const diff = actual - p.max;
        deltaText = `+${diff.toFixed(p.decimals)} ${p.unit} (Üst sınır üstü)`;
        deviations.push(
          `${p.name}: Ölçülen değer ${actual.toFixed(p.decimals)} ${p.unit}, maksimum şart olan ${p.max.toFixed(p.decimals)} ${p.unit} değerinin ${diff.toFixed(p.decimals)} ${p.unit} ÜSTÜNDEDİR.`
        );
      } else {
        passedCount++;
      }

      rows.push({
        kategori: p.category,
        parametre: p.name,
        sart: formatRange(p),
        deger: actual === null ? "Veri Yok" : `${actual.toFixed(p.decimals)} ${p.unit}`,
        durum: status,
        fark: deltaText,
        iz: traceNote,
      });
    }

    let overall_status = "UYGUN";
    let overall_label = "KABUL / UYGUN — ŞARTNAMEYE TAM UYUMLU";
    if (failedCount > 0) {
      overall_status = "UYGUN_DEGIL";
      overall_label = "RET / UYGUN DEĞİL — KRİTİK SAPMA TESPİT EDİLDİ";
    } else if (missingCount > 0) {
      overall_status = "EKSIK";
      overall_label = "KISMİ / EKSİK VERİ — MANUEL İNCELEME GEREKLİ";
    }

    return {
      spec_key: specKey,
      standard_ref: spec.standard_ref,
      overall_status,
      overall_label,
      metadata: extracted.metadata,
      rows,
      deviations,
      missing,
      passedCount,
      failedCount,
      missingCount,
      totalCount: spec.parameters.length,
      audit_trace: extracted.audit_trace,
      raw_text: extracted.raw_text || "",
      source_name: sourceName,
      page_count: extracted.page_count || 1,
    };
  }

  function buildCsvString(result) {
    const headers = [
      "Şarj/Döküm No (Heat No)",
      "Üretici",
      "Standart",
      "Sertifika Tarihi",
      "Hedef Şartname",
      "Genel Karar",
      "Kategori",
      "Parametre",
      "Sipariş Şartı (Min–Max)",
      "Sertifika Değeri (MTC)",
      "Durum",
      "Fark / Açıklama",
    ];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.map(esc).join(",")];
    for (const r of result.rows) {
      lines.push([
        result.metadata.heat_no || "",
        result.metadata.manufacturer || "",
        result.metadata.standard || "",
        result.metadata.cert_date || "",
        result.spec_key,
        result.overall_label,
        r.kategori,
        r.parametre,
        r.sart,
        r.deger,
        r.durum,
        r.fark,
      ].map(esc).join(","));
    }
    return "\uFEFF" + lines.join("\r\n");
  }

  window.TT_PARSER = {
    formatRange,
    extractTextFromPdfArrayBuffer,
    parseTextToCertificate,
    validateCertificate,
    buildCsvString,
  };
})();
