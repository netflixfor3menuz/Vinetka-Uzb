import { useEffect, useRef, useState } from "react";
import AdminPanel from "./components/AdminPanel";
import {
  type Album,
  type FeatureGalleryId,
  type PartnerUniversity,
  type PortfolioImage,
} from "./data/catalog";
import {
  buildPhoneHref,
  buildTelegramOrderLink,
  extractYouTubeId,
  getCachedCMSData,
  getDefaultCMSData,
  loadCMSData,
  saveCMSData,
  type CMSData,
} from "./data/cmsStore";

const navigation = [
  { label: "Albomlar", href: "#albomlar" },
  { label: "Mantiyalar", href: "#portfolio" },
  { label: "Aloqa", href: "#aloqa" },
];

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.2 3.5h3l1.3 3.4-1.8 1.4a10.5 10.5 0 0 0 5 5l1.4-1.8 3.4 1.3v3a1.5 1.5 0 0 1-1.6 1.5A13.8 13.8 0 0 1 2.7 5.1 1.5 1.5 0 0 1 4.2 3.5Z" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

function ArrowUpRight() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M5 15 15 5M6 5h9v9" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return open ? (
    <CloseIcon />
  ) : (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M3 6h14M3 10h14M3 14h14" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="3.6" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.5 6.5 0 1 0 8.4 8.4Z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </svg>
  );
}

function UniversityLogoMark({ item }: { item: PartnerUniversity }) {
  if (item.logoUrl) {
    return <img className="partner-logo-img" src={item.logoUrl} alt={item.shortName} loading="lazy" />;
  }

  return (
    <span className={`partner-logo-word is-${item.style}`}>
      {item.style === "crest" && (
        <svg className="partner-crest-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <path d="M12 3 4 7v5c0 5 3.4 8.8 8 10 4.6-1.2 8-5 8-10V7l-8-4Z" />
          <path d="M9 12h6M12 9v6" />
        </svg>
      )}
      {item.style === "monogram" && (
        <svg className="partner-crest-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <path d="M12 4 3 9l9 5 9-5-9-5ZM5 12.5v4.5L12 21l7-4v-4.5" />
        </svg>
      )}
      <span className="partner-logo-text">
        <strong>{item.shortName}</strong>
        {item.subLabel && <small>{item.subLabel}</small>}
      </span>
    </span>
  );
}

const galleryIdSet = new Set<FeatureGalleryId>([
  "bitiruv-fotosessiyalari",
  "bir-sinf-bir-hikoya",
  "kampus-kunlari",
]);

const parseGalleryHash = (hash: string): FeatureGalleryId | null => {
  const key = hash.replace(/^#/, "") as FeatureGalleryId;
  return galleryIdSet.has(key) ? key : null;
};

const isUrlAdminRoute = () =>
  window.location.hash === "#admin" ||
  window.location.hash === "#/admin" ||
  window.location.pathname === "/admin";

export default function App() {
  const [initialCached] = useState<CMSData | null>(() => getCachedCMSData());
  const [cmsData, setCmsData] = useState<CMSData>(() => initialCached ?? getDefaultCMSData());
  const [isLoading, setIsLoading] = useState<boolean>(() => initialCached === null);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => isUrlAdminRoute());
  const [isCatalogPageOpen, setIsCatalogPageOpen] = useState<boolean>(
    () => window.location.hash === "#katalog",
  );
  const [activeCategory, setActiveCategory] = useState<string>("Barchasi");
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [albumImageIndex, setAlbumImageIndex] = useState(0);
  const [lightboxState, setLightboxState] = useState<{
    items: PortfolioImage[];
    index: number;
  } | null>(null);
  const [activeGalleryId, setActiveGalleryId] = useState<FeatureGalleryId | null>(() =>
    parseGalleryHash(window.location.hash),
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeShortId, setActiveShortId] = useState<string | null>(null);
  const [themeMode, setThemeMode] = useState<"light" | "dark">(() => {
    try {
      return localStorage.getItem("vinetka_theme_mode") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", themeMode);
    try {
      localStorage.setItem("vinetka_theme_mode", themeMode);
    } catch {
      // ignore
    }
  }, [themeMode]);

  const toggleThemeMode = () => {
    setThemeMode((current) => (current === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    let cancelled = false;
    loadCMSData()
      .then((loaded) => {
        if (cancelled) return;
        setCmsData((prev) =>
          JSON.stringify(prev) === JSON.stringify(loaded) ? prev : loaded,
        );
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpdateCMS = (next: CMSData) => {
    setCmsData(next);
    void saveCMSData(next);
  };

  useEffect(() => {
    const handleHashChange = () => {
      if (isUrlAdminRoute()) {
        setIsAdminOpen(true);
        setIsCatalogPageOpen(false);
        setActiveGalleryId(null);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        return;
      }
      setIsAdminOpen(false);
      if (window.location.hash === "#katalog") {
        setIsCatalogPageOpen(true);
        setActiveGalleryId(null);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        return;
      }
      setIsCatalogPageOpen(false);
      const matchedGallery = parseGalleryHash(window.location.hash);
      setActiveGalleryId(matchedGallery);
      if (matchedGallery) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("popstate", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("popstate", handleHashChange);
    };
  }, []);

  const closeAdminPanel = () => {
    window.history.pushState(null, "", "/#bosh-sahifa");
    setIsAdminOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCatalogPage = () => {
    window.location.hash = "katalog";
    setIsCatalogPageOpen(true);
    setActiveGalleryId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeCatalogPage = (targetHash = "#albomlar") => {
    window.history.pushState(null, "", targetHash);
    setIsCatalogPageOpen(false);
    window.setTimeout(() => {
      const targetId = targetHash.replace(/^#/, "") || "albomlar";
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 40);
  };

  const openGalleryPage = (galleryId: FeatureGalleryId) => {
    window.location.hash = galleryId;
    setActiveGalleryId(galleryId);
    setIsCatalogPageOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeGalleryPage = (targetHash = "#bosh-sahifa") => {
    window.history.pushState(null, "", targetHash);
    setActiveGalleryId(null);
    setIsCatalogPageOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const { settings, albums, featureCollections, lookbook, youtubeShorts, partnerUniversities } = cmsData;
  const allCategories = ["Barchasi", ...cmsData.categories];

  const publishedAlbums = albums.filter((album) => !album.hidden);
  const visibleAlbums =
    activeCategory === "Barchasi"
      ? publishedAlbums
      : publishedAlbums.filter((album) => album.category === activeCategory);
  const homeVisibleAlbums = visibleAlbums.slice(0, 6);
  const publishedPartners = partnerUniversities.filter((uni) => !uni.hidden);
  const publishedLookbook = lookbook.filter((item) => !item.hidden);
  const publishedShorts = (youtubeShorts ?? []).filter(
    (short) => !short.hidden && extractYouTubeId(short.url) !== null,
  );
  const modalOpen = selectedAlbum !== null || lightboxState !== null;
  const lookbookCarouselRef = useRef<HTMLDivElement>(null);
  const lookbookPausedRef = useRef<boolean>(false);

  // Smooth infinite loop auto-scroll + infinite manual touch/wheel scroll on lookbook carousel
  useEffect(() => {
    const container = lookbookCarouselRef.current;
    if (!container || isAdminOpen || isCatalogPageOpen || activeGalleryId !== null) return;

    let rafId = 0;
    let resumeTimer = 0;
    let accumulated = container.scrollLeft;

    const normalizeInfiniteScroll = () => {
      const singleSetWidth = container.scrollWidth / 4;
      if (singleSetWidth <= 0) return;
      if (container.scrollLeft >= singleSetWidth * 2.5) {
        container.scrollLeft -= singleSetWidth;
        accumulated = container.scrollLeft;
      } else if (container.scrollLeft <= singleSetWidth * 0.25) {
        container.scrollLeft += singleSetWidth;
        accumulated = container.scrollLeft;
      }
    };

    // Start in the middle set so swiping left or right is immediately infinite
    window.requestAnimationFrame(() => {
      const singleSetWidth = container.scrollWidth / 4;
      if (singleSetWidth > 0 && container.scrollLeft < singleSetWidth * 0.5) {
        container.scrollLeft = singleSetWidth;
        accumulated = singleSetWidth;
      }
    });

    const step = () => {
      const singleSetWidth = container.scrollWidth / 4;
      if (!lookbookPausedRef.current && container && singleSetWidth > 0) {
        accumulated += 0.55;
        if (accumulated >= singleSetWidth * 2) {
          accumulated -= singleSetWidth;
        }
        container.scrollLeft = accumulated;
      } else if (container) {
        normalizeInfiniteScroll();
        accumulated = container.scrollLeft;
      }
      rafId = window.requestAnimationFrame(step);
    };

    const pauseTemporarily = () => {
      lookbookPausedRef.current = true;
      normalizeInfiniteScroll();
      accumulated = container.scrollLeft;
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        normalizeInfiniteScroll();
        accumulated = container.scrollLeft;
        lookbookPausedRef.current = false;
      }, 2200);
    };

    const handleScroll = () => {
      if (lookbookPausedRef.current) {
        normalizeInfiniteScroll();
        accumulated = container.scrollLeft;
      }
    };

    container.addEventListener("touchstart", pauseTemporarily, { passive: true });
    container.addEventListener("touchmove", pauseTemporarily, { passive: true });
    container.addEventListener("wheel", pauseTemporarily, { passive: true });
    container.addEventListener("scroll", handleScroll, { passive: true });

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resumeTimer);
      container.removeEventListener("touchstart", pauseTemporarily);
      container.removeEventListener("touchmove", pauseTemporarily);
      container.removeEventListener("wheel", pauseTemporarily);
      container.removeEventListener("scroll", handleScroll);
    };
  }, [isAdminOpen, isCatalogPageOpen, activeGalleryId, publishedLookbook.length]);

  // Smart background preloader: once main screen renders, quietly warm browser cache for album & gallery photos
  useEffect(() => {
    if (isAdminOpen || isLoading) return;
    const timer = window.setTimeout(() => {
      const urlsToWarm: string[] = [
        ...publishedAlbums.slice(0, 6).map((a) => a.image),
        ...Object.values(featureCollections).flatMap((col) =>
          col.photos.slice(0, 4).map((p) => p.image),
        ),
      ];
      urlsToWarm.forEach((url) => {
        if (!url) return;
        const img = new Image();
        img.decoding = "async";
        img.src = url;
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isAdminOpen, isLoading, publishedAlbums, featureCollections]);

  // When an album modal opens, preload all its internal pages immediately for 0-second next/prev navigation
  useEffect(() => {
    if (!selectedAlbum) return;
    selectedAlbum.gallery.forEach((url) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
    });
  }, [selectedAlbum]);

  useEffect(() => {
    if (!modalOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedAlbum(null);
        setLightboxState(null);
      }

      if (selectedAlbum && event.key === "ArrowRight") {
        setAlbumImageIndex((current) => (current + 1) % selectedAlbum.gallery.length);
      }

      if (selectedAlbum && event.key === "ArrowLeft") {
        setAlbumImageIndex(
          (current) => (current - 1 + selectedAlbum.gallery.length) % selectedAlbum.gallery.length,
        );
      }

      if (lightboxState !== null && event.key === "ArrowRight") {
        setLightboxState((current) =>
          current === null
            ? null
            : { ...current, index: (current.index + 1) % current.items.length },
        );
      }

      if (lightboxState !== null && event.key === "ArrowLeft") {
        setLightboxState((current) =>
          current === null
            ? null
            : {
                ...current,
                index: (current.index - 1 + current.items.length) % current.items.length,
              },
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, lightboxState, selectedAlbum]);

  const openAlbum = (album: Album) => {
    setAlbumImageIndex(0);
    setSelectedAlbum(album);
  };

  const showPortfolioImage = (direction: -1 | 1) => {
    setLightboxState((current) =>
      current === null
        ? null
        : {
            ...current,
            index: (current.index + direction + current.items.length) % current.items.length,
          },
    );
  };

  if (isAdminOpen) {
    return (
      <AdminPanel
        data={cmsData}
        onChange={handleUpdateCMS}
        onClose={closeAdminPanel}
      />
    );
  }

  const orderHref = (productName?: string) =>
    buildTelegramOrderLink(settings.telegramUsername, productName);
  const phoneHref = buildPhoneHref(settings.phoneNumber);

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="header-inner">
          <nav className="desktop-nav" aria-label="Asosiy bo'limlar">
            {activeGalleryId !== null || isCatalogPageOpen ? (
              <button
                className="gallery-back-nav"
                type="button"
                onClick={() =>
                  isCatalogPageOpen ? closeCatalogPage("#albomlar") : closeGalleryPage("#bosh-sahifa")
                }
              >
                ← Orqaga qaytish
              </button>
            ) : (
              navigation.map((item) => (
                <a href={item.href} key={item.href}>
                  {item.label}
                </a>
              ))
            )}
          </nav>

          <a
            className="wordmark"
            href="#bosh-sahifa"
            aria-label="Vinetka bosh sahifasi"
            onClick={(event) => {
              if (activeGalleryId !== null || isCatalogPageOpen) {
                event.preventDefault();
                closeGalleryPage("#bosh-sahifa");
              }
            }}
          >
            {settings.brandName}<span>.</span>
          </a>

          <div className="header-actions">
            <button
              className="theme-toggle"
              type="button"
              onClick={toggleThemeMode}
              aria-label={themeMode === "light" ? "Qora rejimga o'tish" : "Oq rejimga o'tish"}
              title={themeMode === "light" ? "Qora rejim" : "Oq rejim"}
            >
              {themeMode === "light" ? <MoonIcon /> : <SunIcon />}
              <span>{themeMode === "light" ? "Qora" : "Oq"}</span>
            </button>
            <a className="header-order" href={orderHref()} target="_blank" rel="noopener noreferrer">
              Buyurtma berish <ArrowUpRight />
            </a>
            <button
              className="menu-toggle"
              type="button"
              aria-label={mobileMenuOpen ? "Menyuni yopish" : "Menyuni ochish"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              <MenuIcon open={mobileMenuOpen} />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobil bo'limlar">
            {navigation.map((item, index) => (
              <a
                href={item.href}
                key={item.href}
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (activeGalleryId !== null || isCatalogPageOpen) {
                    closeGalleryPage(item.href);
                  }
                }}
              >
                <span>0{index + 1}</span>
                {item.label}
                <ArrowUpRight />
              </a>
            ))}
          </nav>
        )}
      </header>

      {isCatalogPageOpen ? (
        <main className="catalog-full-page page-gutter">
          <div className="gallery-page-top">
            <button
              className="gallery-back-button"
              type="button"
              onClick={() => closeCatalogPage("#albomlar")}
            >
              ← ORQAGA QAYTISH
            </button>
          </div>

          <div className="album-toolbar catalog-page-toolbar">
            <div className="filter-tabs" role="group" aria-label="Albomlarni turiga ko'ra saralash">
              {allCategories.map((category) => (
                <button
                  className={activeCategory === category ? "filter-tab is-active" : "filter-tab"}
                  type="button"
                  key={category}
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="album-grid" aria-live="polite">
            {visibleAlbums.map((album) => (
              <article
                className="album-item"
                key={album.id}
                onClick={() => openAlbum(album)}
              >
                <button
                  className="album-cover image-button"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    openAlbum(album);
                  }}
                  aria-label={`${album.title} albomi tafsilotlarini ko'rish`}
                >
                  {!isLoading && album.image ? (
                    <img src={album.image} alt={album.title} loading="lazy" decoding="async" />
                  ) : (
                    <div className="skeleton-box skeleton-fill" aria-hidden="true" />
                  )}
                </button>
                <div className="album-details">
                  <div className="album-top-row">
                    <h3>{album.title}</h3>
                    <span className="album-price">{album.price}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>
      ) : activeGalleryId !== null ? (
        <main className="gallery-page page-gutter">
          <div className="gallery-page-top">
            <button
              className="gallery-back-button"
              type="button"
              onClick={() => closeGalleryPage("#bosh-sahifa")}
            >
              ← BOSH SAHIFAGA QAYTISH
            </button>
          </div>

          <div className="works-gallery-grid" aria-label="Portfolio rasmlari">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <div
                    className="works-gallery-item skeleton-box"
                    key={`gallery-skeleton-${index}`}
                    aria-hidden="true"
                  />
                ))
              : featureCollections[activeGalleryId].photos.map((photo, index) => (
                  <button
                    className="works-gallery-item image-button"
                    type="button"
                    key={photo.id}
                    onClick={() =>
                      setLightboxState({
                        items: featureCollections[activeGalleryId].photos,
                        index,
                      })
                    }
                    aria-label={`${photo.title} suratini kattalashtirish`}
                  >
                    {photo.image ? (
                      <img src={photo.image} alt={photo.alt} loading="lazy" decoding="async" />
                    ) : (
                      <div className="skeleton-box skeleton-fill" aria-hidden="true" />
                    )}
                  </button>
                ))}
          </div>
        </main>
      ) : (
        <main>
          <section className="hero" id="bosh-sahifa" aria-labelledby="hero-title">
            {!isLoading && settings.heroImage ? (
              <img
                className="hero-image"
                src={settings.heroImage}
                alt="Bitiruv kunida birga tushgan yoshlar"
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
            ) : (
              <div className="hero-image skeleton-box is-dark" aria-hidden="true" />
            )}
            <div className="hero-shade" />
            <div className="hero-copy">
              <h1 id="hero-title">
                <span>{settings.heroTitleLine1}</span>
                <span>{settings.heroTitleLine2}</span>
              </h1>
              <p className="hero-description">{settings.heroDescription}</p>
              <a className="hero-button" href="#albomlar">
                {settings.heroButtonText} <ArrowRight />
              </a>
            </div>
          </section>

          <section className="editorial-section page-gutter" aria-labelledby="editorial-title">
            <div className="editorial-heading">
              <div className="editorial-title-block">
                <h2 id="editorial-title">
                  {settings.editorialTitleLine1}
                  <br />
                  <span>{settings.editorialTitleAccent}</span>
                </h2>
              </div>

              {publishedPartners.length > 0 && (
                <div className="partner-carousel-block">
                  <p className="partner-carousel-title">BIZGA ISHONGAN UNIVERSITETLAR</p>
                  <div className="partner-carousel" aria-label="Bizga ishongan universitetlar logotiplari">
                    <div className="partner-track">
                      {[...publishedPartners, ...publishedPartners].map((uni, idx) => (
                        <div
                          className={idx % publishedPartners.length === 0 ? "partner-item is-featured" : "partner-item"}
                          key={`${uni.id}-${idx}`}
                          aria-hidden={idx >= publishedPartners.length}
                        >
                          <UniversityLogoMark item={uni} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="feature-layout">
              <button
                className="feature-main image-button"
                type="button"
                onClick={() => openGalleryPage("bitiruv-fotosessiyalari")}
                aria-label="Bitiruv fotosessiyalari galereyasiga o'tish"
              >
                {!isLoading && featureCollections["bitiruv-fotosessiyalari"].coverImage ? (
                  <img
                    src={featureCollections["bitiruv-fotosessiyalari"].coverImage}
                    alt={featureCollections["bitiruv-fotosessiyalari"].alt}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                  />
                ) : (
                  <div className="skeleton-box skeleton-fill" aria-hidden="true" />
                )}
                <span className="feature-count">
                  {featureCollections["bitiruv-fotosessiyalari"].badge}
                </span>
                <span className="feature-round">
                  KO'RISH <ArrowUpRight />
                </span>
              </button>
              <div className="feature-side">
                {(["bir-sinf-bir-hikoya", "kampus-kunlari"] as const).map((collectionId) => {
                  const collection = featureCollections[collectionId];
                  return (
                    <button
                      className="feature-small image-button"
                      type="button"
                      key={collection.id}
                      onClick={() => openGalleryPage(collection.id)}
                      aria-label={`${collection.title} galereyasiga o'tish`}
                    >
                      {!isLoading && collection.coverImage ? (
                        <img
                          src={collection.coverImage}
                          alt={collection.alt}
                          loading="eager"
                          decoding="async"
                        />
                      ) : (
                        <div className="skeleton-box skeleton-fill" aria-hidden="true" />
                      )}
                      <span className="feature-small-title">{collection.title}</span>
                      <span className="feature-small-arrow">
                        <ArrowUpRight />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="albums-section page-gutter" id="albomlar" aria-labelledby="albums-title">
            <h2 className="catalog-heading" id="albums-title">
              {settings.catalogTitle}
            </h2>

            <div className="album-toolbar">
              <div className="filter-tabs" role="group" aria-label="Albomlarni turiga ko'ra saralash">
                {allCategories.map((category) => (
                  <button
                    className={activeCategory === category ? "filter-tab is-active" : "filter-tab"}
                    type="button"
                    key={category}
                    aria-pressed={activeCategory === category}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="album-grid" aria-live="polite">
              {homeVisibleAlbums.map((album) => (
                <article
                  className="album-item"
                  key={album.id}
                  onClick={() => openAlbum(album)}
                >
                  <button
                    className="album-cover image-button"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openAlbum(album);
                    }}
                    aria-label={`${album.title} albomi tafsilotlarini ko'rish`}
                  >
                    {!isLoading && album.image ? (
                      <img src={album.image} alt={album.title} loading="lazy" decoding="async" />
                    ) : (
                      <div className="skeleton-box skeleton-fill" aria-hidden="true" />
                    )}
                  </button>
                  <div className="album-details">
                    <div className="album-top-row">
                      <h3>{album.title}</h3>
                      <span className="album-price">{album.price}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="catalog-footer">
              <button
                className="catalog-see-more"
                type="button"
                onClick={openCatalogPage}
              >
                {settings.catalogSeeMoreText}
              </button>
            </div>
          </section>

          <section className="portfolio-section page-gutter" id="portfolio" aria-labelledby="portfolio-title">
            <div className="portfolio-heading">
              <div>
                <h2 className="section-title" id="portfolio-title">
                  {settings.lookbookTitle}
                </h2>
              </div>
            </div>

            {publishedLookbook.length > 0 && (
              <div
                className="lookbook-carousel"
                ref={lookbookCarouselRef}
                aria-label="Mantiya ko'rinishlari karuseli"
                onMouseEnter={() => {
                  lookbookPausedRef.current = true;
                }}
                onMouseLeave={() => {
                  lookbookPausedRef.current = false;
                }}
              >
                <div className="lookbook-track">
                  {[
                    ...publishedLookbook,
                    ...publishedLookbook,
                    ...publishedLookbook,
                    ...publishedLookbook,
                  ].map((image, idx) => (
                    <div
                      className="portfolio-tile lookbook-card"
                      key={`${image.id}-${idx}`}
                    >
                      {!isLoading && image.image ? (
                        <img src={image.image} alt={image.alt} loading="lazy" decoding="async" />
                      ) : (
                        <div className="skeleton-box skeleton-fill" aria-hidden="true" />
                      )}
                      <span className="portfolio-caption">
                        <span>{image.title}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {publishedShorts.length > 0 && (
            <section className="shorts-section page-gutter" id="shorts" aria-labelledby="shorts-title">
              <div className="portfolio-heading">
                <div>
                  <h2 className="section-title" id="shorts-title">
                    {settings.shortsTitle || "YOUTUBE SHORTS"}
                  </h2>
                </div>
              </div>

              <div className="shorts-grid">
                {publishedShorts.map((short) => {
                  const videoId = extractYouTubeId(short.url);
                  if (!videoId) return null;
                  const isPlaying = activeShortId === short.id;
                  return (
                    <article className="short-card" key={short.id}>
                      <div className="short-player-wrap">
                        {isPlaying ? (
                          <iframe
                            className="short-iframe"
                            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`}
                            title={short.title || "YouTube Short"}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        ) : (
                          <button
                            type="button"
                            className="short-poster-btn"
                            onClick={() => setActiveShortId(short.id)}
                            aria-label={`${short.title || "Video"} ni ijro etish`}
                          >
                            <img
                              src={`https://i.ytimg.com/vi/${videoId}/oar2.jpg`}
                              alt={short.title || "YouTube Short"}
                              loading="lazy"
                              decoding="async"
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (!target.dataset.fallback) {
                                  target.dataset.fallback = "1";
                                  target.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
                                }
                              }}
                            />
                            <span className="short-play-badge" aria-hidden="true">
                              <PlayIcon />
                            </span>
                          </button>
                        )}
                      </div>
                      {short.title && (
                        <div className="short-caption">
                          <span>{short.title}</span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          <section className="contact-cta-section page-gutter" id="aloqa" aria-labelledby="contact-cta-title">
            <div className="contact-cta-card">
              <div className="contact-cta-copy">
                <p className="eyebrow">{settings.contactEyebrow}</p>
                <h2 className="contact-cta-title" id="contact-cta-title">
                  {settings.contactTitleLine1}
                  <br />
                  <span>{settings.contactTitleAccent}</span>
                </h2>
                <p className="contact-cta-desc">{settings.contactDescription}</p>
              </div>

              <div className="contact-cta-actions">
                <a
                  className="contact-btn contact-btn-telegram"
                  href={orderHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>TELEGRAMDAN YOZING</span>
                  <span className="contact-btn-icon">
                    <ArrowUpRight />
                  </span>
                </a>

                <a className="contact-btn contact-btn-phone" href={phoneHref}>
                  <span>{settings.phoneNumber}</span>
                  <span className="contact-btn-icon">
                    <PhoneIcon />
                  </span>
                </a>
              </div>
            </div>
          </section>
        </main>
      )}

      <footer className="site-footer page-gutter">
        <div className="footer-main">
          <div className="footer-brand-block">
            <a className="wordmark footer-wordmark" href="#bosh-sahifa">
              {settings.brandName}<span>.</span>
            </a>
            <p>{settings.footerTagline}</p>
          </div>
          <div className="footer-links-block">
            <p className="footer-label">BO'LIMLAR</p>
            {navigation.map((item) => (
              <a href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
          </div>
          <div className="footer-links-block">
            <p className="footer-label">BIZ BILAN ALOQA</p>
            <a
              href={`https://t.me/${settings.telegramUsername.replace(/^@/, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Telegram
            </a>
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{settings.copyrightText}</span>
          <a href="#bosh-sahifa">YUQORIGA <ArrowUpRight /></a>
        </div>
      </footer>

      {selectedAlbum && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedAlbum(null);
          }}
        >
          <section className="album-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-gallery">
              <div className="modal-photo-wrap">
                {selectedAlbum.gallery[albumImageIndex] || selectedAlbum.image ? (
                  <img
                    className="modal-photo"
                    src={selectedAlbum.gallery[albumImageIndex] ?? selectedAlbum.image}
                    alt={`${selectedAlbum.title} ichki sahifalari`}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="modal-photo skeleton-box is-dark" aria-hidden="true" />
                )}
                {selectedAlbum.gallery.length > 0 && (
                  <>
                    <button
                      className="gallery-arrow gallery-arrow-left"
                      type="button"
                      aria-label="Oldingi sahifa"
                      onClick={() =>
                        setAlbumImageIndex(
                          (current) => (current - 1 + selectedAlbum.gallery.length) % selectedAlbum.gallery.length,
                        )
                      }
                    >
                      <ArrowRight />
                    </button>
                    <button
                      className="gallery-arrow gallery-arrow-right"
                      type="button"
                      aria-label="Keyingi sahifa"
                      onClick={() =>
                        setAlbumImageIndex((current) => (current + 1) % selectedAlbum.gallery.length)
                      }
                    >
                      <ArrowRight />
                    </button>
                    <span className="gallery-count">
                      0{albumImageIndex + 1} / 0{selectedAlbum.gallery.length}
                    </span>
                  </>
                )}
              </div>
              <div className="modal-thumbnails" aria-label="Albom sahifalari">
                {selectedAlbum.gallery.map((image, index) => (
                  <button
                    className={albumImageIndex === index ? "thumbnail is-selected" : "thumbnail"}
                    type="button"
                    key={`${image.slice(0, 30)}-${index}`}
                    aria-label={`Albomning ${index + 1}-sahifasi`}
                    aria-pressed={albumImageIndex === index}
                    onClick={() => setAlbumImageIndex(index)}
                  >
                    {image ? (
                      <img src={image} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <div className="skeleton-box skeleton-fill" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="modal-details">
              <button className="modal-close" type="button" aria-label="Oynani yopish" onClick={() => setSelectedAlbum(null)}>
                <CloseIcon />
              </button>
              <div className="modal-detail-content">
                <p className="eyebrow">{selectedAlbum.category.toUpperCase()} ALBOMI</p>
                <h2 id="modal-title">{selectedAlbum.title}</h2>
                <p className="modal-description">{selectedAlbum.summary}</p>
                <dl className="album-specs">
                  <div>
                    <dt>O'lchami</dt>
                    <dd>{selectedAlbum.format}</dd>
                  </div>
                  <div>
                    <dt>Sahifalari</dt>
                    <dd>{selectedAlbum.pages}</dd>
                  </div>
                  <div>
                    <dt>Muqovasi</dt>
                    <dd>{selectedAlbum.cover}</dd>
                  </div>
                </dl>
                <div className="modal-price-row">
                  <span>Narxi</span>
                  <strong>{selectedAlbum.price}</strong>
                </div>
                <a
                  className="modal-order"
                  href={orderHref(selectedAlbum.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  TELEGRAM ORQALI BUYURTMA BERISH <ArrowUpRight />
                </a>
                <p className="modal-footnote">Narx tiraj va tanlangan bezaklarga qarab o'zgarishi mumkin.</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {lightboxState !== null && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio suratlari"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxState(null);
          }}
        >
          <button
            className="lightbox-close"
            type="button"
            aria-label="Suratni yopish"
            onClick={() => setLightboxState(null)}
          >
            <CloseIcon />
          </button>
          <button
            className="lightbox-nav lightbox-prev"
            type="button"
            aria-label="Oldingi surat"
            onClick={() => showPortfolioImage(-1)}
          >
            <ArrowRight />
          </button>
          <figure className="lightbox-figure">
            {lightboxState.items[lightboxState.index]?.image ? (
              <img
                src={lightboxState.items[lightboxState.index].image}
                alt={lightboxState.items[lightboxState.index].alt}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="skeleton-box is-dark" style={{ width: "min(70vw, 680px)", aspectRatio: "1.2" }} aria-hidden="true" />
            )}
            <figcaption>
              <span>{lightboxState.items[lightboxState.index].title}</span>
              <span aria-live="polite">
                {String(lightboxState.index + 1).padStart(2, "0")} /{" "}
                {String(lightboxState.items.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
          <button
            className="lightbox-nav lightbox-next"
            type="button"
            aria-label="Keyingi surat"
            onClick={() => showPortfolioImage(1)}
          >
            <ArrowRight />
          </button>
        </div>
      )}
    </div>
  );
}
