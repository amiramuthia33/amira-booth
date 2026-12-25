(function () {
  const THEMES = {
    lucu: {
      id: "lucu",
      name: "Lucu",
      subtitle: "Stroberi Susu",
      tagline: "Manis, hangat, ala photobooth Jepang & buku stiker.",
      badge: "Favorit",
      defaultFilter: "susu-stroberi",
      defaultFrame: "strip",
      defaultFrameColor: "#FFE8EE",
      defaultPattern: "dots",
      defaultSticker: "pita",
      defaultCaption: "manis sekali hari ini",
      palette: {
        bg: "#FFF6F0",
        surface: "#FFFFFF",
        ink: "#4A2B36",
        muted: "#7F5C68",
        accent: "#F47C98",
        accentDark: "#DE5B7B",
        secondary: "#FFE17D",
        soft: "#FFE6EC",
        dot: "#F3D1DA",
      },
      frameColors: [
        {
          id: "blush",
          name: "Pink Susu",
          hex: "#FFE8EE",
          text: "#4A2B36",
          dark: false,
        },
        {
          id: "cream",
          name: "Krim Vanila",
          hex: "#FFF9F0",
          text: "#4A2B36",
          dark: false,
        },
        {
          id: "butter",
          name: "Mentega",
          hex: "#FFF1B8",
          text: "#4E3921",
          dark: false,
        },
        {
          id: "berry",
          name: "Selai Berry",
          hex: "#5A2E3E",
          text: "#FFF4F6",
          dark: true,
        },
        {
          id: "mint",
          name: "Es Mint",
          hex: "#E1F5EC",
          text: "#2B4A3E",
          dark: false,
        },
      ],
      ringColors: [
        { id: "warm-pink", name: "Blush", hex: "#FFD3DE" },
        { id: "cream", name: "Hangat", hex: "#FFF1D6" },
        { id: "pure", name: "Putih", hex: "#FFFFFF" },
        { id: "peach", name: "Persik", hex: "#FFCEB5" },
      ],
      miniPreviewFilters: ["susu-stroberi", "persik-lembut", "krim-halus"],
    },
    santai: {
      id: "santai",
      name: "Santai",
      subtitle: "Kafe Matcha",
      tagline: "Tenang, natural, nuansa kertas linen & sore hari di kafe.",
      badge: "Adem",
      defaultFilter: "matcha-pagi",
      defaultFrame: "polaroid",
      defaultFrameColor: "#FAF5E8",
      defaultPattern: "plain",
      defaultSticker: "kafe",
      defaultCaption: "santai dulu sebentar",
      palette: {
        bg: "#F4F0E4",
        surface: "#FFFDF7",
        ink: "#383028",
        muted: "#6F6356",
        accent: "#7A9E71",
        accentDark: "#5E8055",
        secondary: "#DFBE99",
        soft: "#E2ECDC",
        dot: "#D9D2C0",
      },
      frameColors: [
        {
          id: "linen",
          name: "Kertas Linen",
          hex: "#FAF5E8",
          text: "#383028",
          dark: false,
        },
        {
          id: "matcha",
          name: "Daun Matcha",
          hex: "#E3ECD9",
          text: "#2E3B2B",
          dark: false,
        },
        {
          id: "oat",
          name: "Latte Oat",
          hex: "#EFE1CF",
          text: "#423124",
          dark: false,
        },
        {
          id: "espresso",
          name: "Kopi Tubruk",
          hex: "#3B312A",
          text: "#F6EFE2",
          dark: true,
        },
        {
          id: "clay",
          name: "Tanah Liat",
          hex: "#F3DFD6",
          text: "#4A2F26",
          dark: false,
        },
      ],
      ringColors: [
        { id: "cream", name: "Lampu Kafe", hex: "#FFECC7" },
        { id: "pure", name: "Alami", hex: "#FFFFFF" },
        { id: "sage", name: "Lembut", hex: "#E4F0DF" },
        { id: "latte", name: "Hangat", hex: "#F5DEC4" },
      ],
      miniPreviewFilters: ["matcha-pagi", "latte-sore", "bw-lembut"],
    },
    retro: {
      id: "retro",
      name: "Retro",
      subtitle: "Roll Film 98",
      tagline: "Hangat, bertekstur grain tipis, kayak kamera sekali pakai.",
      badge: "Analog",
      defaultFilter: "kodak-hangat",
      defaultFrame: "film",
      defaultFrameColor: "#2B2320",
      defaultPattern: "plain",
      defaultSticker: "bintang",
      defaultCaption: "arsip roll 1998",
      palette: {
        bg: "#F3E9DB",
        surface: "#FDF8EF",
        ink: "#3A2A22",
        muted: "#735B4E",
        accent: "#D96B4F",
        accentDark: "#BA5137",
        secondary: "#E8C15A",
        soft: "#F4D8C7",
        dot: "#DCCBBA",
      },
      frameColors: [
        {
          id: "charcoal",
          name: "Seluloid",
          hex: "#2B2320",
          text: "#F6EADB",
          dark: true,
        },
        {
          id: "sepia",
          name: "Arsip Tua",
          hex: "#F4E8D5",
          text: "#3A2A22",
          dark: false,
        },
        {
          id: "terracotta",
          name: "Terakota",
          hex: "#D97B60",
          text: "#FFF7F0",
          dark: true,
        },
        {
          id: "mustard",
          name: "Kuning 90an",
          hex: "#F1D483",
          text: "#3B2D19",
          dark: false,
        },
        {
          id: "teal",
          name: "Hijau Kaleng",
          hex: "#345452",
          text: "#F2EFE6",
          dark: true,
        },
      ],
      ringColors: [
        { id: "amber", name: "Sunset", hex: "#FFD39B" },
        { id: "cream", name: "Bohlam", hex: "#FFEBC2" },
        { id: "peach", name: "Terakota", hex: "#FFCEB0" },
        { id: "pure", name: "Kilat", hex: "#FFFFFF" },
      ],
      miniPreviewFilters: ["kodak-hangat", "senja-film", "sepia-arsip"],
    },
    ceria: {
      id: "ceria",
      name: "Ceria",
      subtitle: "Awan Lemon",
      tagline: "Segar, bersih, cocok buat foto bareng sahabat di hari cerah.",
      badge: "Segar",
      defaultFilter: "langit-cerah",
      defaultFrame: "grid",
      defaultFrameColor: "#E8F2FA",
      defaultPattern: "grid",
      defaultSticker: "bunga",
      defaultCaption: "hari yang cerah!",
      palette: {
        bg: "#EDF4FA",
        surface: "#FFFFFF",
        ink: "#22384E",
        muted: "#59748D",
        accent: "#4F88BA",
        accentDark: "#396E9E",
        secondary: "#F9D656",
        soft: "#D9EAF7",
        dot: "#C4D9EA",
      },
      frameColors: [
        {
          id: "sky",
          name: "Biru Awan",
          hex: "#E8F2FA",
          text: "#22384E",
          dark: false,
        },
        {
          id: "white",
          name: "Putih Bersih",
          hex: "#FFFFFF",
          text: "#22384E",
          dark: false,
        },
        {
          id: "lemon",
          name: "Lemonade",
          hex: "#FFF2B2",
          text: "#38301B",
          dark: false,
        },
        {
          id: "navy",
          name: "Biru Malam",
          hex: "#263D57",
          text: "#F2F7FC",
          dark: true,
        },
        {
          id: "coral",
          name: "Koral Pagi",
          hex: "#FFE3DE",
          text: "#4E2A25",
          dark: false,
        },
      ],
      ringColors: [
        { id: "pure", name: "Cerah", hex: "#FFFFFF" },
        { id: "sky", name: "Sejuk", hex: "#DCEFFF" },
        { id: "lemon", name: "Mentari", hex: "#FFF3BF" },
        { id: "blush", name: "Hangat", hex: "#FFE2E8" },
      ],
      miniPreviewFilters: ["langit-cerah", "soda-biru", "lemon-segar"],
    },
  };

  const FILTERS = [
    {
      id: "asli",
      name: "Asli",
      tag: "Natural",
      themes: ["lucu", "santai", "retro", "ceria"],
      brightness: 1.02,
      contrast: 1.0,
      saturate: 1.0,
      sepia: 0,
      grayscale: 0,
      hueRotate: 0,
      tint: null,
      grain: 0,
      vignette: 0,
      glow: 0,
    },
    {
      id: "susu-stroberi",
      name: "Susu Stroberi",
      tag: "Lucu",
      themes: ["lucu"],
      brightness: 1.09,
      contrast: 0.94,
      saturate: 1.08,
      sepia: 0.05,
      grayscale: 0,
      hueRotate: -4,
      tint: { color: "#FFB8CE", alpha: 0.14 },
      grain: 0.025,
      vignette: 0.06,
      glow: 0.14,
    },
    {
      id: "persik-lembut",
      name: "Persik",
      tag: "Lucu",
      themes: ["lucu", "retro"],
      brightness: 1.08,
      contrast: 0.95,
      saturate: 1.12,
      sepia: 0.12,
      grayscale: 0,
      hueRotate: -6,
      tint: { color: "#FFC8A2", alpha: 0.16 },
      grain: 0.02,
      vignette: 0.08,
      glow: 0.12,
    },
    {
      id: "krim-halus",
      name: "Krim Susu",
      tag: "Lucu",
      themes: ["lucu", "santai"],
      brightness: 1.11,
      contrast: 0.9,
      saturate: 0.88,
      sepia: 0.08,
      grayscale: 0,
      hueRotate: 0,
      tint: { color: "#FFF0DC", alpha: 0.16 },
      grain: 0.02,
      vignette: 0.05,
      glow: 0.18,
    },
    {
      id: "matcha-pagi",
      name: "Matcha Pagi",
      tag: "Santai",
      themes: ["santai"],
      brightness: 1.03,
      contrast: 0.96,
      saturate: 0.86,
      sepia: 0.14,
      grayscale: 0,
      hueRotate: 8,
      tint: { color: "#B7CCA9", alpha: 0.12 },
      grain: 0.04,
      vignette: 0.12,
      glow: 0.06,
    },
    {
      id: "latte-sore",
      name: "Latte Sore",
      tag: "Santai",
      themes: ["santai", "retro"],
      brightness: 1.01,
      contrast: 1.04,
      saturate: 0.84,
      sepia: 0.24,
      grayscale: 0,
      hueRotate: -2,
      tint: { color: "#D4A87E", alpha: 0.15 },
      grain: 0.045,
      vignette: 0.15,
      glow: 0.04,
    },
    {
      id: "bw-lembut",
      name: "Monokrom",
      tag: "Klasik",
      themes: ["santai", "retro", "lucu", "ceria"],
      brightness: 1.05,
      contrast: 1.08,
      saturate: 0,
      sepia: 0.04,
      grayscale: 1,
      hueRotate: 0,
      tint: { color: "#F3ECE2", alpha: 0.05 },
      grain: 0.065,
      vignette: 0.16,
      glow: 0.04,
    },
    {
      id: "kodak-hangat",
      name: "Film Hangat",
      tag: "Retro",
      themes: ["retro"],
      brightness: 1.04,
      contrast: 1.09,
      saturate: 1.15,
      sepia: 0.22,
      grayscale: 0,
      hueRotate: -5,
      tint: { color: "#E8A568", alpha: 0.14 },
      grain: 0.075,
      vignette: 0.2,
      glow: 0.05,
    },
    {
      id: "senja-film",
      name: "Senja 98",
      tag: "Retro",
      themes: ["retro"],
      brightness: 0.99,
      contrast: 1.12,
      saturate: 1.18,
      sepia: 0.18,
      grayscale: 0,
      hueRotate: -10,
      tint: { color: "#D97B60", alpha: 0.16 },
      grain: 0.08,
      vignette: 0.22,
      glow: 0.04,
    },
    {
      id: "sepia-arsip",
      name: "Sepia Tua",
      tag: "Retro",
      themes: ["retro", "santai"],
      brightness: 1.02,
      contrast: 1.02,
      saturate: 0.72,
      sepia: 0.56,
      grayscale: 0,
      hueRotate: 0,
      tint: { color: "#C99B6B", alpha: 0.12 },
      grain: 0.085,
      vignette: 0.24,
      glow: 0,
    },
    {
      id: "langit-cerah",
      name: "Langit Cerah",
      tag: "Ceria",
      themes: ["ceria"],
      brightness: 1.07,
      contrast: 1.03,
      saturate: 1.14,
      sepia: 0,
      grayscale: 0,
      hueRotate: 3,
      tint: { color: "#9BD0FA", alpha: 0.11 },
      grain: 0.015,
      vignette: 0.04,
      glow: 0.08,
    },
    {
      id: "soda-biru",
      name: "Soda Biru",
      tag: "Ceria",
      themes: ["ceria"],
      brightness: 1.05,
      contrast: 1.07,
      saturate: 1.06,
      sepia: 0,
      grayscale: 0,
      hueRotate: 10,
      tint: { color: "#78C2E6", alpha: 0.14 },
      grain: 0.03,
      vignette: 0.08,
      glow: 0.06,
    },
    {
      id: "lemon-segar",
      name: "Lemon Segar",
      tag: "Ceria",
      themes: ["ceria", "lucu"],
      brightness: 1.09,
      contrast: 1.02,
      saturate: 1.16,
      sepia: 0.06,
      grayscale: 0,
      hueRotate: 4,
      tint: { color: "#FFE985", alpha: 0.12 },
      grain: 0.02,
      vignette: 0.05,
      glow: 0.1,
    },
  ];

  const FRAMES = [
    {
      id: "strip",
      name: "Strip Klasik",
      desc: "Ala Life4Cuts vertikal dengan stempel tanggal.",
      recommendedShots: 4,
    },
    {
      id: "grid",
      name: "Kolase 2×2",
      desc: "Kartu pos imut dengan pita washi di sudut.",
      recommendedShots: 4,
    },
    {
      id: "film",
      name: "Roll Film",
      desc: "Bingkai 35mm lengkap lubang rol & nomor.",
      recommendedShots: 4,
    },
    {
      id: "polaroid",
      name: "Polaroid",
      desc: "Bingkai instan dengan ruang caption lebar.",
      recommendedShots: 1,
    },
  ];

  const PATTERNS = [
    { id: "plain", name: "Polos" },
    { id: "dots", name: "Bintik" },
    { id: "grid", name: "Kotak" },
    { id: "stripe", name: "Garis" },
  ];

  const STICKERS = [
    { id: "none", name: "Polos" },
    { id: "pita", name: "Pita" },
    { id: "kafe", name: "Kafe" },
    { id: "bintang", name: "Bintang" },
    { id: "bunga", name: "Bunga" },
    { id: "hati", name: "Hati" },
  ];

  function getFiltersForTheme(themeId) {
    const recommended = [];
    const others = [];
    FILTERS.forEach((f) => {
      if (f.themes.includes(themeId) && f.id !== "asli") {
        recommended.push(f);
      } else {
        others.push(f);
      }
    });
    const asli = FILTERS.find((f) => f.id === "asli");
    const rest = others.filter((f) => f.id !== "asli");
    return [asli, ...recommended, ...rest];
  }

  function getFilterById(id) {
    return FILTERS.find((f) => f.id === id) || FILTERS[0];
  }

  function getFrameById(id) {
    return FRAMES.find((f) => f.id === id) || FRAMES[0];
  }

  function buildFilterString(filterObj, lighting) {
    const f = filterObj || FILTERS[0];
    const l = lighting || {
      brightness: 0,
      contrast: 0,
      saturate: 0,
      warmth: 0,
      glow: 0,
    };

    const brightness = Math.max(
      0.45,
      Math.min(1.85, f.brightness + l.brightness / 100),
    );
    const contrast = Math.max(
      0.5,
      Math.min(1.8, f.contrast + l.contrast / 100),
    );
    const saturate =
      f.grayscale >= 1
        ? 0
        : Math.max(0, Math.min(2.0, f.saturate + l.saturate / 100));
    const warmBoost = l.warmth > 0 ? l.warmth / 260 : 0;
    const sepia = Math.max(0, Math.min(1, f.sepia + warmBoost));
    const hueRotate = f.hueRotate + (l.warmth < 0 ? l.warmth * 0.18 : 0);

    const parts = [
      `brightness(${brightness.toFixed(3)})`,
      `contrast(${contrast.toFixed(3)})`,
      `saturate(${saturate.toFixed(3)})`,
    ];
    if (sepia > 0.005) parts.push(`sepia(${sepia.toFixed(3)})`);
    if (f.grayscale > 0.005) parts.push(`grayscale(${f.grayscale.toFixed(2)})`);
    if (Math.abs(hueRotate) > 0.2)
      parts.push(`hue-rotate(${hueRotate.toFixed(1)}deg)`);
    return parts.join(" ");
  }

  function formatDateDot(date) {
    const d = date || new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  }

  window.amira = window.amira || {};
  window.amira.THEMES = THEMES;
  window.amira.FILTERS = FILTERS;
  window.amira.FRAMES = FRAMES;
  window.amira.PATTERNS = PATTERNS;
  window.amira.STICKERS = STICKERS;
  window.amira.getFiltersForTheme = getFiltersForTheme;
  window.amira.getFilterById = getFilterById;
  window.amira.getFrameById = getFrameById;
  window.amira.buildFilterString = buildFilterString;
  window.amira.formatDateDot = formatDateDot;
})();
