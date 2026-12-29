// TitansTrace — Malzeme Şartnameleri ve Demo Sertifika Veri Bankası (İstemci Taraflı)
window.TT_SPECS = {
  "Ti-6Al-4V (Grade 5) - Havacılık": {
    key: "Ti-6Al-4V (Grade 5) - Havacılık",
    standard_ref: "AMS 4928 / ASTM B348 Grade 5",
    material_group: "Alfa-Beta Titanyum Alaşımı",
    sample_pass: "samples/Ti-6Al-4V_Grade5_UYGUN_EN10204_3.1.pdf",
    sample_fail: "samples/Ti-6Al-4V_Grade5_SAPMA_EN10204_3.1.pdf",
    parameters: [
      { code: "Al", name: "Alüminyum (%Al)", category: "Kimyasal", unit: "%", min: 5.50, max: 6.75, decimals: 2 },
      { code: "V", name: "Vanadyum (%V)", category: "Kimyasal", unit: "%", min: 3.50, max: 4.50, decimals: 2 },
      { code: "Fe", name: "Demir (%Fe)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.30, decimals: 2 },
      { code: "C", name: "Karbon (%C)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.08, decimals: 3 },
      { code: "O", name: "Oksijen (%O)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.20, decimals: 3 },
      { code: "N", name: "Azot (%N)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.05, decimals: 3 },
      { code: "H", name: "Hidrojen (%H)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.0125, decimals: 4 },
      { code: "Rp0.2", name: "Akma Dayanımı (Rp0.2)", category: "Mekanik", unit: "MPa", min: 828, max: null, decimals: 0 },
      { code: "Rm", name: "Çekme Dayanımı (Rm)", category: "Mekanik", unit: "MPa", min: 895, max: null, decimals: 0 },
      { code: "Elongation", name: "Uzama (A50)", category: "Mekanik", unit: "%", min: 10.0, max: null, decimals: 1 },
      { code: "RA", name: "Kesit Daralması (Z)", category: "Mekanik", unit: "%", min: 25.0, max: null, decimals: 1 },
    ],
  },
  "Inconel 718 - Savunma": {
    key: "Inconel 718 - Savunma",
    standard_ref: "AMS 5662 / ASTM B637 (UNS N07718)",
    material_group: "Nikel Bazlı Süperalaşım",
    sample_pass: "samples/Inconel_718_UYGUN_EN10204_3.1.pdf",
    sample_fail: "samples/Inconel_718_SAPMA_EN10204_3.1.pdf",
    parameters: [
      { code: "Ni", name: "Nikel (%Ni)", category: "Kimyasal", unit: "%", min: 50.00, max: 55.00, decimals: 2 },
      { code: "Cr", name: "Krom (%Cr)", category: "Kimyasal", unit: "%", min: 17.00, max: 21.00, decimals: 2 },
      { code: "Nb", name: "Niyobyum+Ta (%Nb)", category: "Kimyasal", unit: "%", min: 4.75, max: 5.50, decimals: 2 },
      { code: "Mo", name: "Molibden (%Mo)", category: "Kimyasal", unit: "%", min: 2.80, max: 3.30, decimals: 2 },
      { code: "Ti", name: "Titanyum (%Ti)", category: "Kimyasal", unit: "%", min: 0.65, max: 1.15, decimals: 2 },
      { code: "Al", name: "Alüminyum (%Al)", category: "Kimyasal", unit: "%", min: 0.20, max: 0.80, decimals: 2 },
      { code: "C", name: "Karbon (%C)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.08, decimals: 3 },
      { code: "Rp0.2", name: "Akma Dayanımı (Rp0.2)", category: "Mekanik", unit: "MPa", min: 1034, max: null, decimals: 0 },
      { code: "Rm", name: "Çekme Dayanımı (Rm)", category: "Mekanik", unit: "MPa", min: 1276, max: null, decimals: 0 },
      { code: "Elongation", name: "Uzama (A50)", category: "Mekanik", unit: "%", min: 12.0, max: null, decimals: 1 },
      { code: "RA", name: "Kesit Daralması (Z)", category: "Mekanik", unit: "%", min: 15.0, max: null, decimals: 1 },
    ],
  },
  "316L Paslanmaz Çelik": {
    key: "316L Paslanmaz Çelik",
    standard_ref: "ASTM A276 / EN 10088-3 (1.4404)",
    material_group: "Östenitik Paslanmaz Çelik",
    sample_pass: "samples/316L_Paslanmaz_Celik_UYGUN_EN10204_3.1.pdf",
    sample_fail: "samples/316L_Paslanmaz_Celik_SAPMA_EN10204_3.1.pdf",
    parameters: [
      { code: "C", name: "Karbon (%C)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.030, decimals: 3 },
      { code: "Cr", name: "Krom (%Cr)", category: "Kimyasal", unit: "%", min: 16.00, max: 18.00, decimals: 2 },
      { code: "Ni", name: "Nikel (%Ni)", category: "Kimyasal", unit: "%", min: 10.00, max: 14.00, decimals: 2 },
      { code: "Mo", name: "Molibden (%Mo)", category: "Kimyasal", unit: "%", min: 2.00, max: 3.00, decimals: 2 },
      { code: "Mn", name: "Mangan (%Mn)", category: "Kimyasal", unit: "%", min: 0.00, max: 2.00, decimals: 2 },
      { code: "Si", name: "Silisyum (%Si)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.75, decimals: 2 },
      { code: "P", name: "Fosfor (%P)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.045, decimals: 3 },
      { code: "S", name: "Kükürt (%S)", category: "Kimyasal", unit: "%", min: 0.00, max: 0.030, decimals: 3 },
      { code: "Rp0.2", name: "Akma Dayanımı (Rp0.2)", category: "Mekanik", unit: "MPa", min: 170, max: null, decimals: 0 },
      { code: "Rm", name: "Çekme Dayanımı (Rm)", category: "Mekanik", unit: "MPa", min: 485, max: null, decimals: 0 },
      { code: "Elongation", name: "Uzama (A50)", category: "Mekanik", unit: "%", min: 40.0, max: null, decimals: 1 },
    ],
  },
};

window.TT_DEMO = {
  "Ti-6Al-4V (Grade 5) - Havacılık": {
    pass: {
      metadata: {
        heat_no: "HT-94827-TI5",
        manufacturer: "Anadolu Özel Alaşımlar A.Ş.",
        standard: "EN 10204 3.1 / AMS 4928 / ASTM B348 Gr.5",
        cert_date: "18.12.2026",
      },
      chemistry: { Al: 6.18, V: 4.02, Fe: 0.16, C: 0.022, O: 0.145, N: 0.012, H: 0.0042 },
      mechanical: { Rp0.2: 912, Rm: 988, Elongation: 14.5, RA: 38.0 },
    },
    fail: {
      metadata: {
        heat_no: "HT-95104-ERR",
        manufacturer: "Vektor Metalurji ve Dövme San. Tic. A.Ş.",
        standard: "EN 10204 3.1 / ASTM B348 Gr.5",
        cert_date: "22.12.2026",
      },
      chemistry: { Al: 6.94, V: 3.31, Fe: 0.37, C: 0.041, O: 0.185, N: 0.019, H: 0.0078 },
      mechanical: { Rp0.2: 798, Rm: 872, Elongation: 11.2, RA: 26.5 },
    },
  },
  "Inconel 718 - Savunma": {
    pass: {
      metadata: {
        heat_no: "HT-718-88241",
        manufacturer: "Marmara Süperalaşım Teknolojileri A.Ş.",
        standard: "EN 10204 3.1 / AMS 5662 / ASTM B637",
        cert_date: "15.12.2026",
      },
      chemistry: { Ni: 52.85, Cr: 18.92, Nb: 5.14, Mo: 3.04, Ti: 0.94, Al: 0.52, C: 0.036 },
      mechanical: { Rp0.2: 1142, Rm: 1368, Elongation: 17.5, RA: 28.0 },
    },
    fail: {
      metadata: {
        heat_no: "HT-718-88905",
        manufacturer: "Marmara Süperalaşım Teknolojileri A.Ş.",
        standard: "EN 10204 3.1 / AMS 5662",
        cert_date: "27.12.2026",
      },
      chemistry: { Ni: 49.10, Cr: 19.45, Nb: 5.72, Mo: 2.95, Ti: 0.89, Al: 0.48, C: 0.045 },
      mechanical: { Rp0.2: 985, Rm: 1240, Elongation: 9.8 },
    },
  },
  "316L Paslanmaz Çelik": {
    pass: {
      metadata: {
        heat_no: "HT-316L-60214",
        manufacturer: "Ege Çelik ve Alaşım Fabrikaları A.Ş.",
        standard: "EN 10204 3.1 / ASTM A276 / EN 10088-3 (1.4404)",
        cert_date: "11.12.2026",
      },
      chemistry: { C: 0.019, Cr: 17.12, Ni: 11.45, Mo: 2.28, Mn: 1.42, Si: 0.46, P: 0.029, S: 0.011 },
      mechanical: { Rp0.2: 295, Rm: 582, Elongation: 49.5 },
    },
    fail: {
      metadata: {
        heat_no: "HT-316L-60977",
        manufacturer: "Kuzey Metal Sanayi Ltd. Şti.",
        standard: "EN 10204 3.1 / EN 10088-3 (1.4404)",
        cert_date: "24.12.2026",
      },
      chemistry: { C: 0.048, Cr: 16.45, Ni: 9.65, Mo: 1.82, Mn: 1.55, Si: 0.52, P: 0.034, S: 0.018 },
      mechanical: { Rp0.2: 240, Rm: 540, Elongation: 36.2 },
    },
  },
};
