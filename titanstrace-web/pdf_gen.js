// TitansTrace — İstemci Taraflı EN 10204 3.1 MTC PDF Üreticisi (jsPDF)
// Sunucuya dosya göndermez; indirilen PDF tekrar panele yüklenip canlı test edilebilir.
(function () {
  function trSafe(str) {
    // jsPDF varsayılan Helvetica fontu ASCII dışındaki Türkçe karakterleri bozabileceğinden
    // güvenli ASCII eşleme yapar (test PDF'i pdf.js ile sorunsuz ayrıştırılır).
    const map = {
      ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I",
      ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U",
      "°": " ", "≥": ">=", "≤": "<=", "–": "-", "Ø": "D",
    };
    return String(str ?? "").replace(/[çÇğĞıİöÖşŞüÜ°≥≤–Ø]/g, (ch) => map[ch] || ch);
  }

  function downloadSampleMtcPdf(specKey, scenario) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert("PDF üretici kütüphanesi (jsPDF) yüklenemedi. Lütfen sayfayı yenileyip tekrar deneyin.");
      return;
    }
    const { jsPDF } = window.jspdf;
    const spec = window.TT_SPECS[specKey];
    const demo = window.TT_DEMO[specKey][scenario];
    const doc = new jsPDF({ unit: "mm", format: "a4" });

    const pageW = 210;
    const margin = 15;
    const contentW = pageW - margin * 2;
    let y = 16;

    // Üst Lacivert Başlık Şeridi
    doc.setFillColor(15, 30, 54);
    doc.rect(margin, y, contentW, 22, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("EN 10204 3.1 MALZEME TEST SERTIFIKASI (MTC)", margin + 5, y + 9);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(trSafe(`Uretici: ${demo.metadata.manufacturer}`), margin + 5, y + 15);
    doc.text(trSafe(`Tarih: ${demo.metadata.cert_date}`), pageW - margin - 5, y + 15, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.text(trSafe(`SENARYO: ${scenario === "pass" ? "UYGUN" : "SAPMA"}`), pageW - margin - 5, y + 9, { align: "right" });
    y += 28;

    // 1. İzlenebilirlik Bilgileri
    doc.setFillColor(41, 45, 50);
    doc.rect(margin, y, contentW, 7, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.text("1. SERTIFIKA VE IZLENEBILIRLIK BILGILERI", margin + 3, y + 4.8);
    y += 7;

    const metaRows = [
      ["Heat No (Sarj/Dokum No)", demo.metadata.heat_no],
      ["Manufacturer (Uretici)", demo.metadata.manufacturer],
      ["Standard (Standart)", demo.metadata.standard],
      ["Date (Sertifika Tarihi)", demo.metadata.cert_date],
      ["Reference Spec", spec.standard_ref],
    ];
    doc.setFontSize(8.2);
    metaRows.forEach(([k, v], idx) => {
      doc.setFillColor(idx % 2 === 0 ? 243 : 255, idx % 2 === 0 ? 244 : 255, idx % 2 === 0 ? 246 : 255);
      doc.setDrawColor(180, 190, 204);
      doc.rect(margin, y, contentW, 8, "FD");
      doc.setTextColor(75, 85, 99);
      doc.setFont("helvetica", "bold");
      doc.text(trSafe(`${k}:`), margin + 3, y + 5.2);
      doc.setTextColor(15, 30, 54);
      doc.text(trSafe(v), margin + 52, y + 5.2);
      y += 8;
    });

    y += 6;

    // 2. Kimyasal Bileşim
    doc.setFillColor(41, 45, 50);
    doc.rect(margin, y, contentW, 7, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.text("2. KIMYASAL BILESIM ANALIZI (Chemical Composition, wt%)", margin + 3, y + 4.8);
    y += 7;

    doc.setFillColor(15, 30, 54);
    doc.rect(margin, y, contentW, 7, "F");
    doc.setFontSize(8);
    doc.text("Element", margin + 3, y + 4.8);
    doc.text("Olculen Deger (%)", margin + 62, y + 4.8);
    doc.text("Yontem", margin + 122, y + 4.8);
    y += 7;

    Object.entries(demo.chemistry).forEach(([sym, val], idx) => {
      doc.setFillColor(idx % 2 === 0 ? 243 : 255, idx % 2 === 0 ? 244 : 255, idx % 2 === 0 ? 246 : 255);
      doc.setDrawColor(180, 190, 204);
      doc.rect(margin, y, contentW, 7.2, "FD");
      const dec = sym === "H" ? 4 : ["C", "O", "N", "P", "S"].includes(sym) ? 3 : 2;
      doc.setTextColor(15, 30, 54);
      doc.setFont("helvetica", "bold");
      doc.text(`${sym}: ${val.toFixed(dec)}%`, margin + 3, y + 4.9);
      doc.setFont("helvetica", "normal");
      doc.text(`${val.toFixed(dec)} % wt`, margin + 62, y + 4.9);
      doc.text(["O", "N", "H"].includes(sym) ? "IGF / LECO" : "OES / XRF", margin + 122, y + 4.9);
      y += 7.2;
    });

    y += 6;

    // 3. Mekanik Testler
    doc.setFillColor(41, 45, 50);
    doc.rect(margin, y, contentW, 7, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.text("3. MEKANIK TEST SONUCLARI (Mechanical Properties - ASTM E8)", margin + 3, y + 4.8);
    y += 7;

    const mechLabels = [
      ["Rp0.2", "Yield Strength (Rp0.2)", "MPa", 0],
      ["Rm", "Tensile Strength (Rm)", "MPa", 0],
      ["Elongation", "Elongation (A50)", "%", 1],
      ["RA", "Reduction of Area (Z)", "%", 1],
    ];
    let rIdx = 0;
    mechLabels.forEach(([key, label, unit, dec]) => {
      if (!(key in demo.mechanical)) return;
      const val = demo.mechanical[key];
      doc.setFillColor(rIdx % 2 === 0 ? 243 : 255, rIdx % 2 === 0 ? 244 : 255, rIdx % 2 === 0 ? 246 : 255);
      doc.setDrawColor(180, 190, 204);
      doc.rect(margin, y, contentW, 7.6, "FD");
      doc.setTextColor(15, 30, 54);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.text(`${label}: ${val.toFixed(dec)} ${unit}`, margin + 3, y + 5.1);
      doc.setFont("helvetica", "normal");
      doc.text("23 C (RT)", margin + 122, y + 5.1);
      y += 7.6;
      rIdx++;
    });

    y += 10;
    doc.setFillColor(243, 244, 246);
    doc.setDrawColor(15, 30, 54);
    doc.rect(margin, y, contentW, 18, "FD");
    doc.setTextColor(15, 30, 54);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.text("EN 10204 3.1 UYGUNLUK BEYANI (DEMO TEST BELGESI)", margin + 4, y + 6);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(75, 85, 99);
    doc.text("Bu belge TitansTrace istemci tarafli PDF ayristirma testi icin uretilmistir.", margin + 4, y + 12);

    const shortSpec = specKey.split(" - ")[0].replace(/\s+/g, "_");
    const fname = `Ornek_${shortSpec}_${scenario === "pass" ? "UYGUN" : "SAPMA"}_EN10204_3.1.pdf`;
    doc.save(fname);
  }

  window.TT_PDF_GEN = { downloadSampleMtcPdf };
})();
