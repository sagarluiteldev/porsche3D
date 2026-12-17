export const locales = ["en", "es", "de", "ja"] as const;

export type Locale = (typeof locales)[number];

export const localeLabels: Record<Locale, string> = {
  en: "English",
  es: "Español",
  de: "Deutsch",
  ja: "日本語",
};

export function isLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

export type FeaturedSlide = {
  id: string;
  title: string;
  subtitle: string;
  price: string;
  location: string;
  imagePath: string;
  modelPath: string | null;
  alt: string;
  specs: {
    year: string;
    mileage: string;
    horsepower: string;
  };
  accent: {
    top: string;
    glow: string;
    haze: string;
  };
  garage: {
    top: string;
    glow: string;
    haze: string;
  };
  garageAccent: {
    top: string;
    haze: string;
  };
};

export type SiteDictionary = {
  metaTitle: string;
  metaDescription: string;
  brandTag: string;
  labels: {
    year: string;
    mileage: string;
    horsepower: string;
    price: string;
    location: string;
  };
  nav: {
    menu: string;
    collection: string;
    garage: string;
    about: string;
    details: string;
    quickLinks: string;
    close: string;
    searchHint: string;
    searchPlaceholder: string;
    searchNoResults: string;
    language: string;
  };
  hero: {
    availability: string;
    previous: string;
    next: string;
    scrollHint: string;
    viewDetail: string;
    fullDetails: string;
  };
  overview: {
    kicker: string;
    title: string;
    body: string;
    cards: Array<{ title: string; body: string }>;
  };
  garage: {
    kicker: string;
    title: string;
    body: string;
    selector: string;
    selectorLabel: string;
    hint: string;
    viewHint: string;
    badge: string;
    arButton: string;
    arStatusReady: string;
    arStatusLoading: string;
    arStatusDesktop: string;
    arStatusUnsupported: string;
    arStatusActive: string;
    arStatusFailed: string;
    qrHeader: string;
    qrHint: string;
  };
  collection: {
    kicker: string;
    title: string;
    body: string;
    viewMore: string;
    garageAction: string;
  };
  details: {
    kicker: string;
    title: string;
    body: string;
    primary: string;
    secondary: string;
  };
  footer: {
    note: string;
    builtWith: string;
    rights: string;
  };
  preloader: {
    telemetryLabel: string;
    calibrating: string;
    ready: string;
    skip: string;
  };
  arPage: {
    backToShowcase: string;
    loadingModel: string;
    scaleReal: string;
    scaleFree: string;
    hint: string;
    unsupportedHint: string;
    errorText: string;
  };
};

export const featuredSlides: FeaturedSlide[] = [
  {
    id: "TAYCAN-S",
    title: "TAYCAN S",
    subtitle: "ZUFFENHAUSEN",
    price: "$194,900",
    location: "Stuttgart, Germany",
    imagePath: "/cars/car-03.png",
    modelPath: "/cars/models/car-03/scene.glb",
    alt: "Porsche Taycan Turbo S",
    specs: {
      year: "2024",
      mileage: "2,100 mi",
      horsepower: "750 hp",
    },
    accent: {
      top: "#e4e5e7",
      glow: "rgba(190, 195, 200, 0.40)",
      haze: "rgba(180, 185, 190, 0.25)",
    },
    garage: {
      top: "#ffffff",
      glow: "rgba(210, 220, 230, 0.1)",
      haze: "rgba(190, 200, 210, 0.03)",
    },
    garageAccent: {
      top: "#f0f4f8",
      haze: "rgba(220, 230, 240, 0.5)",
    },
  },
  {
    id: "GT4-RS",
    title: "GT4 RS",
    subtitle: "LEIPZIG",
    price: "$160,700",
    location: "Saxony, Germany",
    imagePath: "/cars/car-02.png",
    modelPath: "/cars/models/car-02/scene.glb",
    alt: "718 Cayman GT4 RS",
    specs: {
      year: "2023",
      mileage: "840 mi",
      horsepower: "493 hp",
    },
    accent: {
      top: "#d2dfc4",
      glow: "rgba(140, 170, 100, 0.45)",
      haze: "rgba(130, 165, 90, 0.30)",
    },
    garage: {
      top: "#fdfefe",
      glow: "rgba(0, 150, 255, 0.08)",
      haze: "rgba(0, 140, 255, 0.02)",
    },
    garageAccent: {
      top: "#eef8ff",
      haze: "rgba(220, 242, 255, 0.6)",
    },
  },
  {
    id: "911-GT3",
    title: "911 GT3",
    subtitle: "STUTTGART",
    price: "$197,200",
    location: "Baden-Württemberg",
    imagePath: "/cars/car-01.png",
    modelPath: "/cars/models/car-01/scene.glb",
    alt: "Porsche 911 GT3 in Racing Yellow",
    specs: {
      year: "2024",
      mileage: "1,240 mi",
      horsepower: "502 hp",
    },
    accent: {
      top: "#bde4f4",
      glow: "rgba(120, 195, 240, 0.50)",
      haze: "rgba(100, 190, 245, 0.35)",
    },
    garage: {
      top: "#ffffff",
      glow: "rgba(255, 238, 0, 0.12)",
      haze: "rgba(255, 230, 0, 0.04)",
    },
    garageAccent: {
      top: "#fffce0",
      haze: "rgba(255, 248, 200, 0.6)",
    },
  },
];

export const dictionaries: Record<Locale, SiteDictionary> = {
  en: {
    metaTitle: "porsche. Premium Showcase",
    metaDescription: "A full-screen Porsche collector showcase with scroll-timed 3D models, interactive studio garage, and mobile AR.",
    brandTag: "Collector Studio",
    labels: {
      year: "Production",
      mileage: "Distance",
      horsepower: "Output",
      price: "Valuation",
      location: "Location",
    },
    nav: {
      menu: "Navigation menu",
      collection: "Collection",
      garage: "Garage",
      about: "About",
      details: "Engineering",
      quickLinks: "Search & Quick Access",
      close: "Dismiss",
      searchHint: "Jump to section or model...",
      searchPlaceholder: "Search models or sections...",
      searchNoResults: "No matching models or sections",
      language: "Select language",
    },
    hero: {
      availability: "Available Now",
      previous: "Previous vehicle",
      next: "Next vehicle",
      scrollHint: "Scroll to explore",
      viewDetail: "View Details",
      fullDetails: "Registry Detail",
    },
    overview: {
      kicker: "Perspective",
      title: "The Collector's Standard",
      body: "We redefine the automotive acquisition experience through digital fidelity and historical transparency.",
      cards: [
        { title: "Authentication", body: "Every vehicle undergoes a rigorous 150-point inspection." },
        { title: "Global Logistics", body: "White-glove delivery to your doorstep, anywhere in the world." },
        { title: "Curation", body: "Only the most significant models with documented provenance." },
      ],
    },
    garage: {
      kicker: "The Atelier",
      title: "Model Configurator",
      body: "Experience our finest selection in a controlled studio environment. Interact with full 3D fidelity.",
      selector: "Select Model",
      selectorLabel: "Select Model",
      hint: "Drag to rotate view · Scroll to zoom",
      viewHint: "Drag to rotate view · Scroll to zoom",
      badge: "Full 3D",
      arButton: "View in Your Space",
      arStatusReady: "AR Ready",
      arStatusLoading: "Preparing 3D & AR...",
      arStatusDesktop: "AR on Mobile · Scan QR",
      arStatusUnsupported: "AR Unavailable on This Browser",
      arStatusActive: "AR Session Active",
      arStatusFailed: "AR Failed to Launch",
      qrHeader: "AR View",
      qrHint: "Scan with mobile",
    },
    collection: {
      kicker: "Registry",
      title: "Active Collection",
      body: "Our curated lineup of high-performance vehicles, each with a unique narrative.",
      viewMore: "Inspect in Garage",
      garageAction: "Inspect in Garage",
    },
    details: {
      kicker: "Focus",
      title: "Refined Engineering",
      body: "Every curve, every stitch, every roar. We celebrate the intersection of art and mechanics.",
      primary: "Enter Studio",
      secondary: "Back to Home",
    },
    footer: {
      note: "Curating excellence since 1948.",
      builtWith: "Built with Next.js & Framer Motion",
      rights: "© 2026 porsche.",
    },
    preloader: {
      telemetryLabel: "Telemetry Check",
      calibrating: "Calibrating 3D Chassis",
      ready: "Track Ready",
      skip: "Enter Showcase",
    },
    arPage: {
      backToShowcase: "Showcase",
      loadingModel: "Loading 3D & AR...",
      scaleReal: "1:1 Scale",
      scaleFree: "Pinch Scale",
      hint: "Drag to orbit · Pinch to zoom · Tap below for AR",
      unsupportedHint: "Open this page in Safari (iOS) or Chrome (Android) for AR placement.",
      errorText: "Unable to load 3D model.",
    },
  },
  es: {
    metaTitle: "porsche. Exhibición Premium",
    metaDescription: "Exhibición de colección Porsche con modelos 3D sincronizados al desplazamiento, garaje interactivo y realidad aumentada.",
    brandTag: "Estudio Colección",
    labels: {
      year: "Producción",
      mileage: "Distancia",
      horsepower: "Potencia",
      price: "Valoración",
      location: "Ubicación",
    },
    nav: {
      menu: "Menú de navegación",
      collection: "Colección",
      garage: "Garaje",
      about: "Nosotros",
      details: "Ingeniería",
      quickLinks: "Búsqueda y Acceso Rápido",
      close: "Cerrar",
      searchHint: "Saltar a sección o modelo...",
      searchPlaceholder: "Buscar modelos o secciones...",
      searchNoResults: "Sin coincidencias",
      language: "Seleccionar idioma",
    },
    hero: {
      availability: "Disponible",
      previous: "Vehículo anterior",
      next: "Siguiente vehículo",
      scrollHint: "Desplaza para explorar",
      viewDetail: "Ver Detalles",
      fullDetails: "Detalle del Registro",
    },
    overview: {
      kicker: "Perspectiva",
      title: "El Estándar del Coleccionista",
      body: "Redefinimos la experiencia de adquisición automotriz a través de la fidelidad digital y la transparencia histórica.",
      cards: [
        { title: "Autenticación", body: "Cada vehículo se somete a una rigurosa inspección de 150 puntos." },
        { title: "Logística Global", body: "Entrega de guante blanco en su puerta, en cualquier lugar." },
        { title: "Curación", body: "Solo los modelos más significativos con procedencia documentada." },
      ],
    },
    garage: {
      kicker: "El Taller",
      title: "Configurador",
      body: "Experimente nuestra selección en un estudio controlado. Interacción 3D de alta fidelidad.",
      selector: "Seleccionar Modelo",
      selectorLabel: "Seleccionar Modelo",
      hint: "Arrastre para rotar · Rueda para zoom",
      viewHint: "Arrastre para rotar · Rueda para zoom",
      badge: "3D Real",
      arButton: "Ver en Tu Espacio",
      arStatusReady: "AR Listo",
      arStatusLoading: "Preparando 3D y AR...",
      arStatusDesktop: "AR en Móvil · Escanea QR",
      arStatusUnsupported: "AR No Disponible",
      arStatusActive: "Sesión AR Activa",
      arStatusFailed: "Error al Iniciar AR",
      qrHeader: "Vista AR",
      qrHint: "Escanea con móvil",
    },
    collection: {
      kicker: "Registro",
      title: "Colección Activa",
      body: "Nuestra selección de vehículos de alto rendimiento, cada uno con una historia única.",
      viewMore: "Inspeccionar en Garaje",
      garageAction: "Inspeccionar en Garaje",
    },
    details: {
      kicker: "Enfoque",
      title: "Ingeniería Refinada",
      body: "Cada curva, cada puntada, cada rugido. Celebramos la unión del arte y la mecánica.",
      primary: "Entrar al Estudio",
      secondary: "Volver al Inicio",
    },
    footer: {
      note: "Curando la excelencia desde 1948.",
      builtWith: "Creado con Next.js y Framer Motion",
      rights: "© 2026 porsche.",
    },
    preloader: {
      telemetryLabel: "Control Telemetría",
      calibrating: "Calibrando Chasis 3D",
      ready: "Listo en Pista",
      skip: "Entrar",
    },
    arPage: {
      backToShowcase: "Exhibición",
      loadingModel: "Cargando 3D y AR...",
      scaleReal: "Escala 1:1",
      scaleFree: "Escala Libre",
      hint: "Arrastra para rotar · Pellizca para zoom · Toca abajo para AR",
      unsupportedHint: "Abre esta página en Safari (iOS) o Chrome (Android) para usar AR.",
      errorText: "No se pudo cargar el modelo 3D.",
    },
  },
  de: {
    metaTitle: "porsche. Premium-Showcase",
    metaDescription: "Ein Vollbild-Porsche-Sammler-Showcase mit scrollgesteuerten 3D-Modellen, interaktivem Studio-Konfigurator und mobilem AR.",
    brandTag: "Sammler-Atelier",
    labels: {
      year: "Produktion",
      mileage: "Laufleistung",
      horsepower: "Leistung",
      price: "Bewertung",
      location: "Standort",
    },
    nav: {
      menu: "Navigationsmenü",
      collection: "Kollektion",
      garage: "Garage",
      about: "Über",
      details: "Technik",
      quickLinks: "Suche & Schnellzugriff",
      close: "Schließen",
      searchHint: "Zum Bereich springen...",
      searchPlaceholder: "Modelle oder Bereiche suchen...",
      searchNoResults: "Keine Treffer gefunden",
      language: "Sprache wählen",
    },
    hero: {
      availability: "Sofort Verfügbar",
      previous: "Vorheriges Fahrzeug",
      next: "Nächstes Fahrzeug",
      scrollHint: "Scrollen zum Entdecken",
      viewDetail: "Details Anzeigen",
      fullDetails: "Register Details",
    },
    overview: {
      kicker: "Perspektive",
      title: "Der Sammlerstandard",
      body: "Wir definieren das Erlebnis des Autokaufs neu durch digitale Präzision und historische Transparenz.",
      cards: [
        { title: "Authentifizierung", body: "Jedes Fahrzeug wird einer strengen 150-Punkte-Inspektion unterzogen." },
        { title: "Globale Logistik", body: "Lieferung direkt vor Ihre Haustür, überall auf der Welt." },
        { title: "Kuration", body: "Nur die bedeutendsten Modelle mit dokumentierter Herkunft." },
      ],
    },
    garage: {
      kicker: "Das Atelier",
      title: "Konfigurator",
      body: "Erleben Sie unsere Auswahl in einer Studioumgebung. Volle 3D-Präzision.",
      selector: "Modell Wählen",
      selectorLabel: "Modell Wählen",
      hint: "Zum Drehen ziehen · Scrollen zum Zoomen",
      viewHint: "Zum Drehen ziehen · Scrollen zum Zoomen",
      badge: "Echtes 3D",
      arButton: "Im Raum Ansehen",
      arStatusReady: "AR Bereit",
      arStatusLoading: "3D & AR wird geladen...",
      arStatusDesktop: "AR Mobil · QR Scannen",
      arStatusUnsupported: "AR Nicht Verfügbar",
      arStatusActive: "AR-Sitzung Aktiv",
      arStatusFailed: "AR-Start Fehlgeschlagen",
      qrHeader: "AR-Ansicht",
      qrHint: "Mit Handy scannen",
    },
    collection: {
      kicker: "Register",
      title: "Aktive Kollektion",
      body: "Unsere Auswahl an Hochleistungsfahrzeugen, jedes mit einer eigenen Geschichte.",
      viewMore: "In Garage Ansehen",
      garageAction: "In Garage Ansehen",
    },
    details: {
      kicker: "Fokus",
      title: "Feinmechanik",
      body: "Jede Kurve, jede Naht, jedes Brüllen. Wir feiern die Kunst der Mechanik.",
      primary: "Studio Betreten",
      secondary: "Zum Start",
    },
    footer: {
      note: "Exzellenz kuratiert seit 1948.",
      builtWith: "Erstellt mit Next.js & Framer Motion",
      rights: "© 2026 porsche.",
    },
    preloader: {
      telemetryLabel: "Telemetrie-Check",
      calibrating: "3D-Chassis kalibrieren",
      ready: "Startklar",
      skip: "Überspringen",
    },
    arPage: {
      backToShowcase: "Showcase",
      loadingModel: "3D & AR wird geladen...",
      scaleReal: "Maßstab 1:1",
      scaleFree: "Frei skalierbar",
      hint: "Ziehen zum Drehen · Zoomen · Unten für AR tippen",
      unsupportedHint: "Für AR in Safari (iOS) oder Chrome (Android) öffnen.",
      errorText: "3D-Modell konnte nicht geladen werden.",
    },
  },
  ja: {
    metaTitle: "porsche. プレミアムショーケース",
    metaDescription: "スクロール連動3Dモデル、インタラクティブガレージ、モバイルARを備えたポルシェ・コレクターショーケース。",
    brandTag: "コレクタースタジオ",
    labels: {
      year: "生産年度",
      mileage: "走行距離",
      horsepower: "出力",
      price: "価格",
      location: "所在地",
    },
    nav: {
      menu: "ナビゲーションメニュー",
      collection: "コレクション",
      garage: "ガレージ",
      about: "概要",
      details: "エンジニアリング",
      quickLinks: "検索とクイックアクセス",
      close: "閉じる",
      searchHint: "セクションへ...",
      searchPlaceholder: "モデルやセクションを検索...",
      searchNoResults: "一致する結果がありません",
      language: "言語を選択",
    },
    hero: {
      availability: "購入可能",
      previous: "前の車両",
      next: "次の車両",
      scrollHint: "スクロールして探索",
      viewDetail: "詳細を見る",
      fullDetails: "登録詳細",
    },
    overview: {
      kicker: "パースペクティブ",
      title: "コレクターズ・スタンダード",
      body: "デジタル精度と歴史的透明性を通じて、自動車購入体験を再定義します。",
      cards: [
        { title: "認証", body: "すべての車両に厳格な150項目の検査を実施しています。" },
        { title: "グローバル・ロジスティクス", body: "世界中どこへでも。最高級の配送サービスをお届けします。" },
        { title: "キュレーション", body: "確かな出自を持つ、歴史的に重要なモデルのみを厳選。" },
      ],
    },
    garage: {
      kicker: "アトリエ",
      title: "コンフィギュレーター",
      body: "スタジオ環境での精鋭セレクション。フル3Dの忠実度をご体験ください。",
      selector: "モデル選択",
      selectorLabel: "モデル選択",
      hint: "ドラッグで回転 · スクロールで拡大",
      viewHint: "ドラッグで回転 · スクロールで拡大",
      badge: "フル3D",
      arButton: "自分の空間で見る",
      arStatusReady: "AR準備完了",
      arStatusLoading: "3D & ARを準備中...",
      arStatusDesktop: "モバイルAR · QRをスキャン",
      arStatusUnsupported: "このブラウザはAR非対応です",
      arStatusActive: "ARセッション起動中",
      arStatusFailed: "ARの起動に失敗しました",
      qrHeader: "ARビュー",
      qrHint: "スマホでスキャン",
    },
    collection: {
      kicker: "レジストリ",
      title: "アクティブコレクション",
      body: "独自の物語を持つ、高性能車両の厳選ラインナップ。",
      viewMore: "ガレージで確認",
      garageAction: "ガレージで確認",
    },
    details: {
      kicker: "フォーカス",
      title: "洗練されたエンジニアリング",
      body: "曲線、ステッチ、咆哮。アートとメカニクスの融合を称えます。",
      primary: "スタジオに入る",
      secondary: "ホームに戻る",
    },
    footer: {
      note: "1948年以来、卓越性を追求。",
      builtWith: "Next.jsとFramer Motionで構築",
      rights: "© 2026 porsche.",
    },
    preloader: {
      telemetryLabel: "テレメトリー確認",
      calibrating: "3Dシャシー調整中",
      ready: "走行準備完了",
      skip: "スキップ",
    },
    arPage: {
      backToShowcase: "ショーケース",
      loadingModel: "3D & ARを読み込み中...",
      scaleReal: "1:1 実寸",
      scaleFree: "自由サイズ",
      hint: "ドラッグで回転 · ピンチで拡大 · 下のボタンでAR起動",
      unsupportedHint: "AR表示にはiOSのSafariまたはAndroidのChromeで開いてください。",
      errorText: "3Dモデルを読み込めませんでした。",
    },
  },
};
