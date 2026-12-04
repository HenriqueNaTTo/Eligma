import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bug,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FlaskConical,
  Github,
  Globe2,
  History,
  Home,
  Info,
  LayoutGrid,
  LayoutTemplate,
  Mail,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppMark } from "@/components/brand/AppMark";
import {
  APP_VERSION,
  FEATURES,
  ISSUES_NEW_URL,
  ISSUES_URL,
  LICENSE_URL,
  PLATFORMS,
  RELEASES_PAGE_URL,
  RELEASES_URL,
  REPO_URL,
  STATS,
  TEMPLATES,
  docMeta,
} from "./data";
import { DOCS, updatesFor, type DocPage, type UpdateEntry } from "./docs";
import { LOCALES, NAV_TABS, SITE, parseHash, tabHref, type Locale, type TabId } from "./site";
import { AppPreview, type PreviewVariant } from "./components/AppPreview";
import { cn } from "@/lib/utils";

const NAV_ICONS: Record<TabId, LucideIcon> = {
  principal: Home,
  funcionalidades: LayoutGrid,
  templates: LayoutTemplate,
  downloads: Download,
  atualizacoes: History,
  documentacao: BookOpen,
  sobre: Info,
  contato: Mail,
};

/**
 * Abas exibidas na barra central. "Sobre" e "Contato" continuam no menu mobile
 * e no rodapé: com oito abas a barra ficaria sem folga entre a marca e as ações.
 */
const PRIMARY_TABS: TabId[] = [
  "principal",
  "funcionalidades",
  "templates",
  "downloads",
  "atualizacoes",
  "documentacao",
];

const ACTION_ICONS = { issues: Bug, releases: Download, docs: BookOpen } as const;

const REVEAL_VARIANTS = {
  up: "",
  fade: "landing-reveal-fade",
  scale: "landing-reveal-scale",
  left: "landing-reveal-left",
  right: "landing-reveal-right",
} as const;

function Reveal({
  children,
  className,
  delay = 0,
  variant = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: keyof typeof REVEAL_VARIANTS;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      element.dataset.visible = "true";
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            element.dataset.visible = "true";
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={cn("landing-reveal", REVEAL_VARIANTS[variant], className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
        <span aria-hidden className="h-px w-5 bg-primary/60" />
        {eyebrow}
      </p>
      <h2 className="mt-2 text-balance text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{title}</h2>
      {subtitle ? (
        <p className="mt-3 text-balance text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
      ) : null}
    </div>
  );
}

function siteStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage ?? null : null;
  } catch {
    return null;
  }
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function readingMinutes(page: DocPage): number {
  const words = page.sections.reduce((total, section) => {
    const text = [section.heading, ...section.paragraphs, ...(section.bullets ?? [])].join(" ");
    return total + text.split(/\s+/).filter(Boolean).length;
  }, 0);
  return Math.max(1, Math.round(words / 180));
}

function useSiteTheme(): { dark: boolean; toggle: () => void } {
  const [dark, setDark] = useState(() => siteStorage()?.getItem("eligma:theme") !== "light");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    siteStorage()?.setItem("eligma:theme", dark ? "dark" : "light");
  }, [dark]);
  return { dark, toggle: () => setDark((value) => !value) };
}

function useLocale(): { locale: Locale; setLocale: (locale: Locale) => void } {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const stored = siteStorage()?.getItem("eligma:locale");
    if (stored === "pt" || stored === "en" || stored === "es" || stored === "zh") return stored;
    // O Eligma nasceu em português; o seletor de idioma fica no cabeçalho.
    return "pt";
  });
  const setLocale = (next: Locale) => {
    setLocaleState(next);
    siteStorage()?.setItem("eligma:locale", next);
  };
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale === "zh" ? "zh-CN" : locale;
  }, [locale]);
  return { locale, setLocale };
}

function useRoute(): { tab: TabId; doc: string | null; navigate: (tab: TabId, doc?: string | null) => void } {
  const [route, setRoute] = useState(() =>
    parseHash(typeof window === "undefined" ? "" : window.location.hash),
  );
  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const navigate = (tab: TabId, doc?: string | null) => {
    const hash = doc ? `#documentacao/${doc}` : tabHref(tab);
    if (window.location.hash === hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    window.location.hash = hash;
  };
  return { tab: route.tab, doc: route.doc, navigate };
}

/** Faz o brilho do hero acompanhar o ponteiro, sem re-renderizar o React. */
function usePointerGlow<T extends HTMLElement>(): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (typeof requestAnimationFrame !== "function") return;
      const rect = element.getBoundingClientRect();
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        element.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
        element.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
      });
    };
    element.addEventListener("pointermove", onMove);
    return () => {
      element.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}

function CountStat({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const target = Number.parseInt(value, 10);
  const [visible, setVisible] = useState(false);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || Number.isNaN(target) || target === 0 || prefersReducedMotion()) {
      setDisplay(Number.isNaN(target) ? 0 : target);
      return;
    }
    if (typeof requestAnimationFrame !== "function") {
      setDisplay(target);
      return;
    }
    let frame = 0;
    const startAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startAt) / 900);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, visible]);

  return (
    <div ref={ref} className="px-4 py-5 text-center first:pl-0 last:pr-0">
      <p className="landing-stat-value text-2xl font-semibold tracking-tight text-foreground">
        {Number.isNaN(target) ? value : display}
      </p>
      <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}

export function LandingApp() {
  const { locale, setLocale } = useLocale();
  const { dark, toggle } = useSiteTheme();
  const { tab, doc, navigate } = useRoute();
  const copy = SITE[locale];

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <BetaBar copy={copy} navigate={navigate} />
      <Header
        copy={copy}
        tab={tab}
        locale={locale}
        setLocale={setLocale}
        dark={dark}
        toggleTheme={toggle}
        navigate={navigate}
      />
      <main key={tab} className="landing-page-enter flex-1">
        {tab === "principal" ? <HomePage copy={copy} locale={locale} navigate={navigate} /> : null}
        {tab === "funcionalidades" ? <FeaturesPage copy={copy} navigate={navigate} /> : null}
        {tab === "templates" ? <TemplatesPage copy={copy} navigate={navigate} /> : null}
        {tab === "downloads" ? <DownloadsPage copy={copy} navigate={navigate} /> : null}
        {tab === "atualizacoes" ? <UpdatesPage copy={copy} locale={locale} navigate={navigate} /> : null}
        {tab === "documentacao" ? <DocsPage copy={copy} locale={locale} doc={doc} navigate={navigate} /> : null}
        {tab === "sobre" ? <AboutPage copy={copy} /> : null}
        {tab === "contato" ? <ContactPage copy={copy} navigate={navigate} /> : null}
      </main>
      <Footer copy={copy} navigate={navigate} locale={locale} />
    </div>
  );
}

function BetaBar({
  copy,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  return (
    <div className="border-b border-amber-500/25 bg-amber-500/[0.07]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-1.5 sm:px-6">
        <span className="shrink-0 border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-200">
          {copy.beta.tag}
        </span>
        <p className="min-w-0 flex-1 text-[10px] leading-snug text-amber-900/85 dark:text-amber-100/80">
          {copy.beta.message}
        </p>
        <button
          type="button"
          onClick={() => navigate("atualizacoes")}
          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-amber-700 hover:underline dark:text-amber-200"
        >
          {copy.beta.link} <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

function LocaleMenu({
  locale,
  setLocale,
  label,
}: {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LOCALES.find((item) => item.id === locale) ?? LOCALES[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex h-8 items-center gap-1.5 border px-2 text-[10px] font-medium transition-colors",
          open
            ? "border-primary/50 bg-primary/10 text-foreground"
            : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground",
        )}
      >
        <Globe2 className="h-3 w-3" />
        <span className="tabular-nums">{current.short}</span>
        <ChevronDown
          className={cn("h-3 w-3 transition-transform duration-200", open ? "rotate-180" : "rotate-0")}
        />
      </button>
      {open ? (
        <div
          role="listbox"
          aria-label={label}
          className="landing-menu-pop absolute right-0 top-[calc(100%+6px)] z-50 w-44 border border-border bg-popover p-1 shadow-floating"
        >
          {LOCALES.map((item) => {
            const active = item.id === locale;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLocale(item.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 px-2 py-1.5 text-left text-[11px] transition-colors",
                  active
                    ? "bg-primary/10 text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <span className="w-5 shrink-0 text-[9px] font-semibold tracking-wide text-muted-foreground">
                  {item.short}
                </span>
                <span className="flex-1 truncate">{item.label}</span>
                {active ? <Check className="h-3 w-3 shrink-0 text-primary" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function Header({
  copy,
  tab,
  locale,
  setLocale,
  dark,
  toggleTheme,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  tab: TabId;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dark: boolean;
  toggleTheme: () => void;
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 8);
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (frame) return;
      if (typeof requestAnimationFrame === "function") {
        frame = requestAnimationFrame(update);
        return;
      }
      update();
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const go = (id: TabId, doc?: string | null) => {
    setMenuOpen(false);
    navigate(id, doc);
  };

  return (
    <header
      className="landing-header sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl"
      data-scrolled={scrolled}
    >
      <div className="mx-auto grid h-14 max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-4 sm:px-6">
        <a
          href="#principal"
          className="flex min-w-0 items-center gap-2 justify-self-start"
          onClick={(event) => {
            event.preventDefault();
            go("principal");
          }}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center border border-border bg-card">
            <AppMark className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold leading-tight tracking-tight">Eligma</span>
            <span className="block truncate text-[8.5px] leading-tight text-muted-foreground">{copy.brandTagline}</span>
          </span>
          <span className="ml-1 hidden shrink-0 items-center border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-300 xl:inline-flex">
            {copy.beta.tag} · v{APP_VERSION}
          </span>
        </a>

        <nav aria-label={copy.navLabel} className="hidden min-w-0 items-center justify-self-center lg:flex">
          {PRIMARY_TABS.map((id) => {
            const Icon = NAV_ICONS[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                aria-current={tab === id ? "page" : undefined}
                data-active={tab === id}
                className={cn(
                  "landing-nav-link relative flex items-center gap-1.5 whitespace-nowrap border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors",
                  tab === id
                    ? "border-border bg-secondary text-foreground"
                    : "border-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon className="hidden h-3.5 w-3.5 shrink-0 xl:block" />
                {copy.nav[id]}
                {id === "atualizacoes" ? <span className="landing-new-dot" aria-hidden /> : null}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          <LocaleMenu locale={locale} setLocale={setLocale} label={copy.language} />
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-8 w-8 place-items-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label={copy.theme}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => go("downloads")}
            className="landing-cta ml-0.5 hidden h-8 items-center gap-1.5 bg-primary px-3 text-[11px] font-medium text-primary-foreground sm:flex"
          >
            <Download className="h-3.5 w-3.5" />
            {copy.download}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label={copy.menu}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            className="grid h-8 w-8 place-items-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <span
        aria-hidden
        className="landing-progress pointer-events-none absolute inset-x-0 bottom-0 h-px bg-primary"
        style={{ transform: `scaleX(${progress})`, opacity: progress > 0.01 ? 0.8 : 0 }}
      />

      {menuOpen ? (
        <div
          id="site-menu"
          className="landing-mobile-panel absolute inset-x-0 top-full border-b border-border bg-background/95 shadow-floating backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
            <div className="grid grid-cols-2 gap-1">
              {NAV_TABS.map((id) => {
                const Icon = NAV_ICONS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => go(id)}
                    aria-current={tab === id ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 border px-2.5 py-2 text-left text-[11px] transition-colors",
                      tab === id
                        ? "border-primary/40 bg-primary/10 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="flex-1 truncate">{copy.nav[id]}</span>
                    {tab === id ? <Check className="h-3 w-3 shrink-0 text-primary" /> : null}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => go("downloads")}
              className="landing-cta mt-2 flex h-9 w-full items-center justify-center gap-1.5 bg-primary text-[11px] font-medium text-primary-foreground"
            >
              <Download className="h-3.5 w-3.5" /> {copy.download}
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function HomePage({
  copy,
  locale,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  locale: Locale;
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  const [preview, setPreview] = useState<PreviewVariant>("game");
  const heroRef = usePointerGlow<HTMLElement>();
  const updates = updatesFor(locale);
  const latestRelease = updates.find((entry) => entry.status !== "next") ?? updates[0];

  return (
    <>
      <section ref={heroRef} className="landing-canvas relative overflow-hidden border-b border-border">
        <div className="landing-hero-glow pointer-events-none absolute -right-40 -top-52 h-[560px] w-[560px]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,hsl(var(--canvas))_0%,transparent_18%,transparent_82%,hsl(var(--canvas))_100%)]" />
        <div className="landing-hero-spot pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-20">
          <div>
            <div
              className="landing-enter mb-4 inline-flex items-center gap-2 border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-medium text-primary"
              style={{ animationDelay: "0ms" }}
            >
              <Sparkles className="h-3 w-3" />
              {copy.hero.badge}
            </div>
            <h1
              className="landing-enter text-balance text-[38px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl lg:text-[58px]"
              style={{ animationDelay: "80ms" }}
            >
              {copy.hero.titleA}{" "}
              <span className="landing-gradient-text bg-gradient-to-r from-primary via-[#60a5fa] to-[#a855f7] bg-clip-text text-transparent">
                {copy.hero.titleB}
              </span>
            </h1>
            <p
              className="landing-enter mt-5 max-w-xl text-pretty text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]"
              style={{ animationDelay: "150ms" }}
            >
              {copy.hero.subtitle}
            </p>
            <div className="landing-enter mt-6 flex flex-wrap items-center gap-2" style={{ animationDelay: "220ms" }}>
              <button
                type="button"
                onClick={() => navigate("downloads")}
                className="landing-cta flex h-10 items-center gap-2 bg-primary px-4 text-[12px] font-medium text-primary-foreground"
              >
                <Download className="h-4 w-4" />
                {copy.hero.primary}
              </button>
              <button
                type="button"
                onClick={() => navigate("templates")}
                className="landing-cta flex h-10 items-center gap-2 border border-border bg-background px-4 text-[12px] font-medium text-foreground"
              >
                {copy.hero.secondary}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="landing-enter mt-4 flex flex-wrap items-center gap-1.5" style={{ animationDelay: "280ms" }}>
              <span className="landing-chip landing-chip-green">
                {copy.downloadsSection.versionLabel} {APP_VERSION}
              </span>
              <span className="landing-chip landing-chip-amber">{copy.beta.tag}</span>
              <span className="landing-chip landing-chip-outline">{copy.downloadsSection.openSource}</span>
              <span className="landing-chip landing-chip-outline">
                {[copy.platforms.windows, copy.platforms.linux, copy.platforms.macos].join(" · ")}
              </span>
            </div>
          </div>

          <div className="landing-enter-scale" style={{ animationDelay: "130ms" }}>
            <div className="mb-2 flex items-center gap-1">
              {(
                [
                  ["game", copy.preview.game],
                  ["web", copy.preview.web],
                  ["mobile", copy.preview.mobile],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreview(id)}
                  aria-pressed={preview === id}
                  className={cn(
                    "border px-2 py-1 text-[10px] transition-all duration-200",
                    preview === id
                      ? "border-primary/50 bg-primary/10 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
              <span className="ml-auto text-[9px] text-muted-foreground">{copy.preview.label}</span>
            </div>
            <div key={preview} className="landing-preview-pop">
              <AppPreview variant={preview} labels={copy.preview} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[9px] text-muted-foreground">
              <span className="border border-border bg-background px-1.5 py-0.5">PNG 2×</span>
              <span className="border border-border bg-background px-1.5 py-0.5">SVG</span>
              <span className="border border-border bg-background px-1.5 py-0.5">HTML + CSS</span>
              <span className="border border-border bg-background px-1.5 py-0.5">Tailwind</span>
              <span className="border border-border bg-background px-1.5 py-0.5">Atlas 9-slice</span>
              <span className="ml-auto">{copy.hero.note.split("·")[0]?.trim()}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-border px-4 sm:px-6 md:grid-cols-4">
          {STATS.map((stat, index) => (
            <CountStat key={copy.stats[index]} value={stat.value} label={copy.stats[index]} />
          ))}
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <Reveal>
          <SectionHeader
            eyebrow={copy.featuresSection.eyebrow}
            title={copy.featuresSection.title}
            subtitle={copy.featuresSection.subtitle}
          />
        </Reveal>
        <div className="mx-auto mt-8 grid max-w-6xl gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.slice(0, 6).map((feature, index) => {
            const Icon = feature.icon;
            const item = copy.features[feature.id];
            return (
              <Reveal key={feature.id} delay={index * 40} variant="fade">
                <div className="landing-feature h-full bg-background p-5">
                  <span
                    className="landing-feature-icon grid h-8 w-8 place-items-center border"
                    style={{ borderColor: `${feature.accent}55`, backgroundColor: `${feature.accent}18`, color: feature.accent }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-[13px] font-semibold">{item.title}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => navigate("funcionalidades")}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
          >
            {copy.nav.funcionalidades} <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </section>

      <section className="border-y border-border bg-[hsl(var(--sidebar))] px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
          <Reveal variant="left">
            <div className="border border-border bg-background p-6">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#38bdf8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" /> {copy.game.eyebrow}
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{copy.game.title}</h2>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{copy.game.description}</p>
              <ul className="mt-4 space-y-1.5">
                {copy.game.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#38bdf8]" /> {bullet}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("templates")}
                className="mt-5 inline-flex items-center gap-1 text-[11px] font-medium text-[#38bdf8] hover:underline"
              >
                {copy.game.cta} <ArrowRight className="h-3 w-3" />
              </button>
              <MiniHud />
            </div>
          </Reveal>
          <Reveal delay={80} variant="right">
            <div className="border border-border bg-background p-6">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a855f7]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a855f7]" /> {copy.web.eyebrow}
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{copy.web.title}</h2>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{copy.web.description}</p>
              <ul className="mt-4 space-y-1.5">
                {copy.web.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#a855f7]" /> {bullet}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("templates")}
                className="mt-5 inline-flex items-center gap-1 text-[11px] font-medium text-[#a855f7] hover:underline"
              >
                {copy.web.cta} <ArrowRight className="h-3 w-3" />
              </button>
              <MiniHtml />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <Reveal>
          <SectionHeader
            eyebrow={copy.templatesSection.eyebrow}
            title={copy.templatesSection.title}
            subtitle={copy.templatesSection.subtitle}
          />
        </Reveal>
        <div className="mx-auto mt-8 grid max-w-6xl gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.slice(0, 3).map((template, index) => (
            <Reveal key={template.id} delay={index * 50} variant="scale">
              <TemplateCard copy={copy} template={template} onClick={() => navigate("templates")} />
            </Reveal>
          ))}
        </div>
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => navigate("templates")}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
          >
            {copy.nav.templates} <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </section>

      {latestRelease ? (
        <section className="border-t border-border bg-[hsl(var(--sidebar))] px-4 py-12 sm:px-6">
          <Reveal variant="fade">
            <div className="mx-auto flex max-w-5xl flex-col gap-4 border border-border bg-background p-5 sm:flex-row sm:items-center sm:gap-6">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                  {copy.updatesSection.eyebrow}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="landing-chip landing-chip-green">v{latestRelease.version}</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> {latestRelease.date}
                  </span>
                  <span className="text-[10px] text-muted-foreground">· {copy.updatesSection.latest}</span>
                </div>
                <h2 className="mt-1.5 text-[15px] font-semibold tracking-tight">{latestRelease.title}</h2>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{latestRelease.notes[0]}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate("atualizacoes")}
                className="landing-cta inline-flex h-9 shrink-0 items-center gap-1.5 border border-border bg-background px-3 text-[11px] font-medium text-foreground"
              >
                {copy.nav.atualizacoes} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </Reveal>
        </section>
      ) : null}

      <section className="border-t border-border landing-canvas px-4 py-16 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 text-center">
          <AppMark className="h-8 w-8 text-foreground" />
          <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{copy.hero.titleA}</h2>
          <p className="max-w-xl text-[12px] leading-relaxed text-muted-foreground">{copy.hero.note}</p>
          <button
            type="button"
            onClick={() => navigate("downloads")}
            className="landing-cta inline-flex h-10 items-center gap-2 bg-primary px-5 text-[12px] font-medium text-primary-foreground"
          >
            <Download className="h-4 w-4" /> {copy.hero.primary}
          </button>
        </div>
      </section>
    </>
  );
}

function MiniHud() {
  return (
    <div className="mt-5 border border-[#233a59] bg-[#070b10] p-2">
      <div className="relative aspect-[16/7] overflow-hidden border border-[#1b2b45]">
        <div className="absolute inset-3 border border-dashed border-[#38bdf8]/30" />
        <div className="absolute left-2 top-2 flex items-center gap-1.5 border border-[#233a59] bg-[#0d1727] p-1">
          <span className="h-5 w-5 rounded-full bg-[linear-gradient(135deg,#38bdf8,#6366f1)]" />
          <span>
            <span className="block h-1 w-10 bg-[#9fc3ea]/60" />
            <span className="mt-0.5 block h-1 w-8 bg-[#ef4444]" />
            <span className="mt-0.5 block h-0.5 w-6 bg-[#38bdf8]" />
          </span>
        </div>
        <div className="absolute right-2 top-2 h-8 w-12 border border-[#233a59] bg-[#0a1422]" />
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
          {[0, 1, 2, 3].map((index) => (
            <span key={index} className="h-4 w-4 border border-[#233a59] bg-[#0e1a2a]" />
          ))}
        </div>
        <span className="absolute bottom-1 right-1 text-[5px] text-[#7f9bbd]">safe area</span>
      </div>
    </div>
  );
}

function MiniHtml() {
  return (
    <div className="mt-5 border border-border bg-[#0d1117] p-2 font-mono text-[8px] leading-relaxed text-[#8b949e]">
      <div className="mb-1 flex gap-1">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500/80" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500/80" />
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/80" />
        <span className="ml-1 text-[7px] text-[#6e7781]">export.html</span>
      </div>
      <div className="rounded-sm border border-[#30363d] bg-[#161b22] p-2">
        <span className="text-[#ff7b72]">&lt;div</span>{" "}
        <span className="text-[#79c0ff]">class</span>=
        <span className="text-[#a5d6ff]">"frame"</span>
        <span className="text-[#ff7b72]">&gt;</span>
        <div className="pl-3">
          <span className="text-[#ff7b72]">&lt;section</span>{" "}
          <span className="text-[#79c0ff]">data-layout</span>=
          <span className="text-[#a5d6ff]">"row"</span>
          <span className="text-[#ff7b72]">&gt;</span>
          <div className="pl-3 text-[#7ee787]">flex · gap 16 · padding 24</div>
          <span className="text-[#ff7b72]">&lt;/section&gt;</span>
        </div>
        <span className="text-[#ff7b72]">&lt;/div&gt;</span>
      </div>
      <div className="mt-1 flex items-center justify-between text-[7px]">
        <span>PNG 2× · SVG · HTML</span>
        <span className="text-[#7ee787]">build ok</span>
      </div>
    </div>
  );
}

function TemplateCard({
  copy,
  template,
  onClick,
}: {
  copy: (typeof SITE)[Locale];
  template: (typeof TEMPLATES)[number];
  onClick: () => void;
}) {
  const name = copy.templates[template.id];
  const Icon = template.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className="landing-lift group flex h-full w-full flex-col overflow-hidden border border-border bg-background text-left"
    >
      <div
        className="relative flex h-28 items-end gap-1.5 p-3"
        style={{ background: `radial-gradient(circle at 85% 5%, ${template.accent}33, transparent 55%), #0f131a` }}
      >
        <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] [background-size:14px_14px]" />
        <div className="relative flex w-full items-end gap-1.5">
          <div className="h-10 w-16 border border-white/15 bg-white/5" />
          <div className="flex-1 space-y-1">
            <div className="h-1.5 w-4/5 rounded-full" style={{ backgroundColor: template.accent }} />
            <div className="h-1.5 w-3/5 rounded-full bg-white/20" />
            <div className="h-1.5 w-2/5 rounded-full bg-white/10" />
          </div>
          <div className="h-12 w-12 border border-white/15 bg-white/5" />
        </div>
        <span className="absolute right-2 top-2 flex items-center gap-1 border border-white/10 bg-black/40 px-1.5 py-0.5 text-[8px] text-white/70">
          <Icon className="h-2.5 w-2.5" /> {template.size}
        </span>
      </div>
      <div className="flex-1 border-t border-border p-3">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-medium">{name.name}</p>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </div>
        <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-muted-foreground">{name.description}</p>
        <span className="mt-2 inline-block border border-border px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-muted-foreground">
          {template.mode === "game" ? copy.templatesSection.modeGame : copy.templatesSection.modeWeb}
        </span>
      </div>
    </button>
  );
}

function FeaturesPage({
  copy,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  return (
    <>
      <PageHero
        eyebrow={copy.featuresSection.eyebrow}
        title={copy.featuresSection.title}
        subtitle={copy.featuresSection.subtitle}
      />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            const item = copy.features[feature.id];
            return (
              <Reveal key={feature.id} delay={index * 30} variant="fade">
                <div className="landing-feature h-full bg-background p-5">
                  <span
                    className="landing-feature-icon grid h-8 w-8 place-items-center border"
                    style={{ borderColor: `${feature.accent}55`, backgroundColor: `${feature.accent}18`, color: feature.accent }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-[13px] font-semibold">{item.title}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-10" variant="fade">
          <div className="border border-border">
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {copy.featuresSection.formatsTitle}
              </span>
              <span className="text-[9px] text-muted-foreground">{copy.featuresSection.formatsNote}</span>
            </div>
            <div className="divide-y divide-border">
              {copy.featuresSection.formats.map((format) => (
                <div key={format.name} className="grid grid-cols-[110px_1fr] items-center gap-3 px-4 py-2 text-[11px]">
                  <span className="font-mono text-foreground">{format.name}</span>
                  <span className="text-muted-foreground">{format.description}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => navigate("downloads")}
            className="landing-cta inline-flex h-9 items-center gap-2 bg-primary px-4 text-[11px] font-medium text-primary-foreground"
          >
            <Download className="h-3.5 w-3.5" /> {copy.hero.primary}
          </button>
          <button
            type="button"
            onClick={() => navigate("documentacao", "exportacao")}
            className="landing-cta inline-flex h-9 items-center gap-2 border border-border bg-background px-4 text-[11px] font-medium"
          >
            {copy.nav.documentacao} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </>
  );
}

function TemplatesPage({
  copy,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  return (
    <>
      <PageHero
        eyebrow={copy.templatesSection.eyebrow}
        title={copy.templatesSection.title}
        subtitle={copy.templatesSection.subtitle}
      />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((template, index) => (
            <Reveal key={template.id} delay={index * 40} variant="scale">
              <TemplateCard copy={copy} template={template} onClick={() => navigate("downloads")} />
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center text-[10px] text-muted-foreground">{copy.templatesSection.note}</p>
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => navigate("downloads")}
            className="landing-cta inline-flex h-9 items-center gap-2 bg-primary px-4 text-[11px] font-medium text-primary-foreground"
          >
            <Download className="h-3.5 w-3.5" /> {copy.downloadsSection.button}
          </button>
        </div>
      </section>
    </>
  );
}

function DownloadsPage({
  copy,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  return (
    <>
      <PageHero
        eyebrow={copy.downloadsSection.eyebrow}
        title={copy.downloadsSection.title}
        subtitle={copy.downloadsSection.subtitle}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="landing-chip landing-chip-green">
            {copy.downloadsSection.versionLabel} {APP_VERSION}
          </span>
          <span className="landing-chip landing-chip-amber">{copy.beta.tag}</span>
          <span className="landing-chip landing-chip-outline">{copy.downloadsSection.openSource}</span>
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
          >
            {copy.downloadsSection.allReleases} <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
        <div className="border border-amber-500/30 bg-amber-500/[0.06] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300">
              <FlaskConical className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-amber-700 dark:text-amber-200">
                {copy.downloadsSection.notice.title}
              </p>
              <ul className="mt-2 space-y-1">
                {copy.downloadsSection.notice.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500/80" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {PLATFORMS.map((platform, index) => {
            const Icon = platform.icon;
            const platformCopy = copy.downloadsSection.platformCopy[platform.id];
            return (
              <Reveal key={platform.id} delay={index * 60} variant="scale">
                <div className="flex h-full flex-col border border-border bg-background p-5">
                  <div className="flex items-start justify-between">
                    <span className="grid h-9 w-9 place-items-center border border-border bg-card text-foreground">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[9px] text-muted-foreground">v{APP_VERSION}</span>
                  </div>
                  <h3 className="mt-3 text-[14px] font-semibold">{copy.platforms[platform.id]}</h3>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{platformCopy.subtitle}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {platform.formats.map((format) => (
                      <span key={format} className="border border-border bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                        {format}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 flex-1 text-[10.5px] leading-relaxed text-muted-foreground">
                    {platformCopy.description}
                  </p>
                  <a
                    href={RELEASES_PAGE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="landing-cta mt-4 flex h-9 items-center justify-center gap-2 border border-border bg-background text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {copy.downloadsSection.button} <Download className="h-3.5 w-3.5" />
                  </a>
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="flex gap-3 border border-border bg-background p-4">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold">{copy.downloadsSection.unsigned.title}</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted-foreground">
                {copy.downloadsSection.unsigned.body}
              </p>
            </div>
          </div>
          <div className="border border-border bg-background p-4">
            <p className="text-[12px] font-semibold">{copy.downloadsSection.requirements.title}</p>
            <ul className="mt-2 space-y-1">
              {copy.downloadsSection.requirements.items.map((item) => (
                <li key={item} className="flex items-start gap-1.5 text-[10.5px] leading-snug text-muted-foreground">
                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold">
            <span aria-hidden className="h-px w-4 bg-primary/60" />
            {copy.downloadsSection.after}
          </h2>
          <ol className="mt-3 grid gap-2 sm:grid-cols-3">
            {copy.downloadsSection.steps.map((step, index) => (
              <li key={step.title} className="h-full">
                <Reveal delay={index * 60} variant="fade" className="h-full">
                  <div className="h-full border border-border bg-background p-3">
                    <span className="text-[10px] font-mono text-primary">{index + 1}</span>
                    <p className="mt-1 text-[11px] font-medium">{step.title}</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">{step.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => navigate("atualizacoes")}
            className="landing-cta inline-flex h-9 items-center gap-2 border border-border bg-background px-4 text-[11px] font-medium"
          >
            {copy.nav.atualizacoes} <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="landing-cta inline-flex h-9 items-center gap-2 border border-border bg-background px-4 text-[11px] font-medium"
          >
            {copy.updatesSection.releases} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    </>
  );
}

function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <section className="landing-canvas relative overflow-hidden border-b border-border">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,transparent_60%,hsl(var(--canvas))_100%)]" />
      <div className="landing-enter relative mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 lg:pb-16 lg:pt-16">
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
          <span aria-hidden className="h-px w-6 bg-primary/60" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl text-balance text-[34px] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[44px] lg:text-[52px]">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-[13px] leading-relaxed text-muted-foreground sm:text-[14px]">
          {subtitle}
        </p>
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </section>
  );
}

function DocCard({
  copy,
  page,
  onClick,
}: {
  copy: (typeof SITE)[Locale];
  page: DocPage;
  onClick: () => void;
}) {
  const meta = docMeta(page.id);
  const Icon = meta.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className="landing-lift group flex h-full w-full flex-col border border-border bg-background p-4 text-left hover:border-primary/30"
    >
      <div className="flex items-start gap-3">
        <span
          className="grid h-9 w-9 shrink-0 place-items-center border"
          style={{ borderColor: `${meta.accent}55`, backgroundColor: `${meta.accent}18`, color: meta.accent }}
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold">{page.title}</span>
          <span className="mt-0.5 block truncate font-mono text-[9px] text-muted-foreground">{meta.file}</span>
        </span>
        <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
      <p className="mt-3 flex-1 text-[11.5px] leading-relaxed text-muted-foreground">{page.summary}</p>
      <div className="mt-3 flex items-center gap-3 border-t border-border pt-2.5 text-[9px] uppercase tracking-wider text-muted-foreground">
        <span>
          {page.sections.length} {copy.docsSection.sections}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" /> {readingMinutes(page)} {copy.docsSection.minutes}
        </span>
      </div>
    </button>
  );
}

function DocsIndex({
  copy,
  locale,
  pages,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  locale: Locale;
  pages: DocPage[];
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const needle = normalizeText(query.trim());
  const filtered = needle
    ? pages.filter((page) => {
        const haystack = [
          page.title,
          page.summary,
          ...page.sections.flatMap((section) => [
            section.heading,
            ...section.paragraphs,
            ...(section.bullets ?? []),
          ]),
        ].join(" ");
        return normalizeText(haystack).includes(needle);
      })
    : pages;

  return (
    <>
      <PageHero eyebrow={copy.docsSection.eyebrow} title={copy.docsSection.title} subtitle={copy.docsSection.subtitle}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex h-10 w-full max-w-sm items-center border border-border bg-background transition-colors focus-within:border-primary/50">
            <Search className="ml-2.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.docsSection.search}
              aria-label={copy.docsSection.search}
              className="h-full w-full bg-transparent px-2 text-[11.5px] outline-none placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={copy.docsSection.clear}
                className="mr-1.5 grid h-6 w-6 place-items-center text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {copy.docsSection.count.replace("{shown}", String(filtered.length)).replace("{total}", String(pages.length))}
          </span>
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
        {filtered.length === 0 ? (
          <p className="border border-dashed border-border px-4 py-10 text-center text-[11px] text-muted-foreground">
            {copy.docsSection.empty}
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((page, index) => (
              <Reveal key={page.id} delay={index * 40} variant="fade">
                <DocCard copy={copy} page={page} onClick={() => navigate("documentacao", page.id)} />
              </Reveal>
            ))}
          </div>
        )}
        {locale !== "pt" && locale !== "en" ? (
          <p className="mt-4 border border-border bg-background px-3 py-2 text-[10px] leading-snug text-muted-foreground">
            {copy.docsSection.englishOnly}
          </p>
        ) : null}
      </section>
    </>
  );
}

function DocReader({
  copy,
  pages,
  page,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  pages: DocPage[];
  page: DocPage;
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  const meta = docMeta(page.id);
  const Icon = meta.icon;
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <button
        type="button"
        onClick={() => navigate("documentacao")}
        className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3 w-3" /> {copy.docsSection.backIndex}
      </button>

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_240px]">
        <article className="max-w-3xl">
          <div className="flex items-center gap-2">
            <span
              className="grid h-8 w-8 place-items-center border"
              style={{ borderColor: `${meta.accent}55`, backgroundColor: `${meta.accent}18`, color: meta.accent }}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span className="font-mono text-[9px] text-muted-foreground">{meta.file}</span>
          </div>
          <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-0.03em] sm:text-[36px]">
            {page.title}
          </h1>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{page.summary}</p>
          <div className="mt-2 flex items-center gap-3 text-[9px] uppercase tracking-wider text-muted-foreground">
            <span>
              {page.sections.length} {copy.docsSection.sections}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {readingMinutes(page)} {copy.docsSection.minutes}
            </span>
          </div>

          <div className="mt-7 space-y-6">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-[13px] font-semibold">{section.heading}</h2>
                <div className="mt-1.5 space-y-2">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-[11.5px] leading-relaxed text-muted-foreground">
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-2 space-y-1">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-border pt-3">
            <button
              type="button"
              onClick={() => navigate("documentacao")}
              className="text-[10px] text-muted-foreground hover:text-foreground"
            >
              {copy.docsSection.backIndex}
            </button>
            <button
              type="button"
              onClick={() => navigate("downloads")}
              className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
            >
              {copy.downloadsSection.button} <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </article>

        <aside className="h-fit border border-border bg-background p-2 lg:sticky lg:top-20">
          <p className="px-1 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {copy.docsSection.eyebrow}
          </p>
          <nav aria-label={copy.docsSection.eyebrow} className="grid gap-0.5">
            {pages.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate("documentacao", item.id)}
                aria-current={item.id === page.id ? "page" : undefined}
                className={cn(
                  "flex items-center gap-1.5 px-1.5 py-1.5 text-left text-[10.5px] transition-colors",
                  item.id === page.id
                    ? "bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <ChevronRight className="h-3 w-3 shrink-0" /> {item.title}
              </button>
            ))}
          </nav>
          <div className="mt-2 border-t border-border pt-2">
            <button
              type="button"
              onClick={() => navigate("atualizacoes")}
              className="flex w-full items-center gap-1.5 px-1.5 py-1 text-left text-[10px] text-primary hover:underline"
            >
              {copy.nav.atualizacoes} <ArrowRight className="h-3 w-3" />
            </button>
            <a
              href={ISSUES_NEW_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-1 flex items-center gap-1.5 px-1.5 py-1 text-[10px] text-muted-foreground hover:text-foreground"
            >
              {copy.contactSection.newIssue} <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}

function DocsPage({
  copy,
  locale,
  doc,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  locale: Locale;
  doc: string | null;
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  const pages = DOCS[locale] ?? DOCS.en;
  if (!doc) {
    return <DocsIndex copy={copy} locale={locale} pages={pages} navigate={navigate} />;
  }
  const page = pages.find((item) => item.id === doc) ?? pages[0];
  return <DocReader copy={copy} pages={pages} page={page} navigate={navigate} />;
}

function UpdateCard({
  copy,
  update,
  isLatest,
}: {
  copy: (typeof SITE)[Locale];
  update: UpdateEntry;
  isLatest: boolean;
}) {
  const upcoming = update.status === "next";
  return (
    <article
      className={cn(
        "relative border bg-background p-4",
        upcoming ? "border-dashed border-border" : isLatest ? "border-primary/40 shadow-floating" : "border-border",
      )}
    >
      <span className="landing-timeline-dot" data-active={!upcoming} aria-hidden />
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "border px-1.5 py-0.5 text-[9px] font-medium",
            upcoming
              ? "border-border bg-muted text-muted-foreground"
              : "border-primary/30 bg-primary/10 text-primary",
          )}
        >
          v{update.version}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Clock className="h-3 w-3" /> {update.date}
        </span>
        {upcoming ? (
          <span className="ml-auto border border-border px-1.5 py-0.5 text-[9px] text-muted-foreground">
            {copy.updatesSection.next}
          </span>
        ) : isLatest ? (
          <span className="ml-auto flex items-center gap-1 border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[9px] font-medium text-primary">
            <Sparkles className="h-2.5 w-2.5" /> {copy.updatesSection.latest}
          </span>
        ) : null}
      </div>
      <h2 className="mt-2 text-[13px] font-semibold">{update.title}</h2>
      <ul className="mt-2 space-y-1">
        {update.notes.map((note) => (
          <li key={note} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
            <Check className={cn("mt-0.5 h-3 w-3 shrink-0", upcoming ? "text-muted-foreground" : "text-emerald-500")} />
            {note}
          </li>
        ))}
      </ul>
    </article>
  );
}

function UpdatesPage({
  copy,
  locale,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  locale: Locale;
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  const updates = updatesFor(locale);
  const upcoming = updates.filter((entry) => entry.status === "next");
  const released = updates.filter((entry) => entry.status !== "next");
  const ordered = [...upcoming, ...released];
  const latestVersion = released[0]?.version ?? APP_VERSION;
  const roadmap = upcoming.flatMap((entry) => entry.notes).slice(0, 4);

  return (
    <>
      <PageHero
        eyebrow={copy.updatesSection.eyebrow}
        title={copy.updatesSection.title}
        subtitle={copy.updatesSection.subtitle}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="landing-chip landing-chip-green">
            {copy.downloadsSection.versionLabel} {latestVersion}
          </span>
          <span className="landing-chip landing-chip-amber">{copy.beta.tag}</span>
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
          >
            {copy.updatesSection.releases} <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </PageHero>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_260px] lg:py-12">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            <Clock className="h-3 w-3" /> {copy.updatesSection.history}
          </div>
          <div className="landing-timeline space-y-3">
            {ordered.map((update, index) => (
              <Reveal key={update.version} delay={index * 70} variant="right">
                <UpdateCard
                  copy={copy}
                  update={update}
                  isLatest={update.status !== "next" && update.version === latestVersion}
                />
              </Reveal>
            ))}
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-20 lg:self-start">
          <div className="border border-border bg-background p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {copy.updatesSection.latest}
            </p>
            <p className="mt-1 text-xl font-semibold tracking-tight">v{latestVersion}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">{copy.free}</p>
            <button
              type="button"
              onClick={() => navigate("downloads")}
              className="landing-cta mt-3 flex h-8 w-full items-center justify-center gap-1.5 bg-primary text-[11px] font-medium text-primary-foreground"
            >
              <Download className="h-3.5 w-3.5" /> {copy.downloadsSection.button}
            </button>
          </div>

          {roadmap.length > 0 ? (
            <div className="border border-border bg-[hsl(var(--sidebar))] p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {copy.updatesSection.roadmap}
              </p>
              <ul className="mt-2 space-y-1">
                {roadmap.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[10px] leading-snug text-muted-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[9px] leading-snug text-muted-foreground">{copy.updatesSection.roadmapNote}</p>
              <a
                href={ISSUES_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
              >
                {copy.contactSection.issues} <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          ) : null}

          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="landing-lift flex items-center justify-between border border-border bg-background p-3 text-[10px] text-muted-foreground"
          >
            {copy.updatesSection.releases}
            <ExternalLink className="h-3 w-3" />
          </a>
        </aside>
      </section>
    </>
  );
}

function AboutPage({ copy }: { copy: (typeof SITE)[Locale] }) {
  const rows: [string, string][] = [
    [copy.aboutSection.rows.model, copy.aboutSection.modelValue],
    [copy.aboutSection.rows.platforms, [copy.platforms.windows, copy.platforms.linux, copy.platforms.macos].join(", ")],
    [copy.aboutSection.rows.license, "MIT"],
    [copy.aboutSection.rows.version, APP_VERSION],
  ];
  const stack = copy.aboutSection.stack.split(" · ");

  return (
    <>
      <PageHero eyebrow={copy.aboutSection.eyebrow} title={copy.aboutSection.title} subtitle={copy.aboutSection.subtitle} />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-4">
            {copy.aboutSection.body.map((paragraph) => (
              <Reveal key={paragraph} variant="fade">
                <p className="max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">{paragraph}</p>
              </Reveal>
            ))}
            <Reveal variant="fade" delay={80}>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {stack.map((item) => (
                  <span key={item} className="landing-chip">
                    {item}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal variant="right" delay={60}>
            <aside className="h-fit border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-semibold">{copy.aboutSection.summary}</p>
                <span className="landing-chip landing-chip-green">v{APP_VERSION}</span>
              </div>
              <dl className="mt-3 divide-y divide-border">
                {rows.map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-[9px] uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
                    <dd className="text-right text-[11px] font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="landing-cta inline-flex h-8 items-center gap-1.5 border border-border bg-background px-2.5 text-[10px] font-medium text-foreground hover:border-primary/40 hover:text-primary"
                >
                  {copy.aboutSection.repository} <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href={LICENSE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 px-2.5 text-[10px] text-muted-foreground hover:text-foreground"
                >
                  {copy.footer.license} MIT <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-border bg-[hsl(var(--sidebar))] px-4 py-12 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-6xl">
          <Reveal variant="fade">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
              <span aria-hidden className="h-px w-6 bg-primary/60" />
              {copy.aboutSection.principles.eyebrow}
            </p>
            <h2 className="mt-3 max-w-2xl text-balance text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              {copy.aboutSection.principles.title}
            </h2>
            <p className="mt-2 max-w-2xl text-[12px] leading-relaxed text-muted-foreground">
              {copy.aboutSection.principles.subtitle}
            </p>
          </Reveal>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {copy.aboutSection.points.map((point, index) => (
              <Reveal key={point.title} delay={index * 60} variant="fade">
                <div className="h-full border border-border bg-background p-4">
                  <span className="font-mono text-[10px] text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <p className="mt-1.5 text-[12px] font-semibold">{point.title}</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-muted-foreground">{point.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function ContactPage({
  copy,
  navigate,
}: {
  copy: (typeof SITE)[Locale];
  navigate: (tab: TabId, doc?: string | null) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [kind, setKind] = useState<"bug" | "idea" | "docs">("bug");
  const [message, setMessage] = useState("");
  const limit = 4000;
  const form = copy.contactSection.form;

  const issueTitle = `[${form.kinds[kind]}] ${subject.trim() || form.title}`;
  const signature = [name.trim(), email.trim()].filter(Boolean).join(" · ");
  const issueBody = [message.trim(), signature ? `— ${signature}` : ""].filter(Boolean).join("\n\n");
  const label = kind === "bug" ? "bug" : kind === "idea" ? "enhancement" : "documentation";
  const issueHref = `${ISSUES_NEW_URL}?title=${encodeURIComponent(issueTitle)}&body=${encodeURIComponent(issueBody)}&labels=${encodeURIComponent(label)}`;

  return (
    <>
      <PageHero eyebrow={copy.contactSection.eyebrow} title={copy.contactSection.title} subtitle={copy.contactSection.body} />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="grid content-start gap-2">
            {copy.contactSection.actions.map((action) => {
              const Icon = ACTION_ICONS[action.target];
              const content = (
                <>
                  <span className="grid h-9 w-9 shrink-0 place-items-center border border-border bg-card text-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold">{action.title}</span>
                    <span className="mt-0.5 block text-[10.5px] leading-relaxed text-muted-foreground">{action.body}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-primary hover:underline">
                      {action.cta}
                      {action.target === "docs" ? <ArrowRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                    </span>
                  </span>
                </>
              );
              if (action.target === "docs") {
                return (
                  <button
                    key={action.title}
                    type="button"
                    onClick={() => navigate("documentacao")}
                    className="landing-lift flex gap-3 border border-border bg-background p-4 text-left"
                  >
                    {content}
                  </button>
                );
              }
              return (
                <a
                  key={action.title}
                  href={action.target === "releases" ? RELEASES_PAGE_URL : ISSUES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="landing-lift flex gap-3 border border-border bg-background p-4"
                >
                  {content}
                </a>
              );
            })}

            <div className="flex gap-3 border border-border bg-[hsl(var(--sidebar))] p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold">{copy.contactSection.privacy.title}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">{copy.contactSection.privacy.body}</p>
              </div>
            </div>
          </div>

          <div className="border border-border bg-background">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold">{form.title}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{form.subtitle}</p>
              </div>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 border border-border px-2 py-1 text-[9px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
              >
                <Github className="h-3 w-3" /> GitHub
              </a>
            </div>

            <div className="grid gap-3 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="landing-field-label">{form.name}</span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={form.namePlaceholder}
                    maxLength={80}
                    className="landing-field"
                  />
                </label>
                <label className="block">
                  <span className="landing-field-label">{form.email}</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={form.emailPlaceholder}
                    maxLength={120}
                    className="landing-field"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="landing-field-label">{form.subject}</span>
                  <input
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    placeholder={form.subjectPlaceholder}
                    maxLength={120}
                    className="landing-field"
                  />
                </label>
                <label className="block">
                  <span className="landing-field-label">{form.kind}</span>
                  <select
                    value={kind}
                    onChange={(event) => setKind(event.target.value as "bug" | "idea" | "docs")}
                    className="landing-field"
                  >
                    <option value="bug">{form.kinds.bug}</option>
                    <option value="idea">{form.kinds.idea}</option>
                    <option value="docs">{form.kinds.docs}</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="landing-field-label">{form.message}</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value.slice(0, limit))}
                  placeholder={form.messagePlaceholder}
                  rows={7}
                  className="landing-field leading-relaxed"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[9px] text-muted-foreground">
                  {form.counter.replace("{count}", String(message.length))}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={issueHref}
                  target="_blank"
                  rel="noreferrer"
                  className="landing-cta flex h-10 items-center justify-center gap-2 bg-primary px-4 text-[11px] font-medium text-primary-foreground"
                >
                  <Github className="h-4 w-4" /> {form.submit}
                </a>
                <span className="text-[9px] text-muted-foreground">{form.note}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Footer({
  copy,
  navigate,
  locale,
}: {
  copy: (typeof SITE)[Locale];
  navigate: (tab: TabId, doc?: string | null) => void;
  locale: Locale;
}) {
  const docs = DOCS[locale] ?? DOCS.en;
  return (
    <footer className="border-t border-border bg-[hsl(var(--sidebar))]">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center border border-border bg-card">
              <AppMark className="h-4 w-4" />
            </span>
            <span className="text-[13px] font-semibold">Eligma</span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">{copy.footer.tagline}</p>
          <p className="mt-3 text-[9px] text-muted-foreground">
            {copy.version} {APP_VERSION} · {copy.free}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{copy.footer.product}</p>
          <div className="mt-2 grid gap-1">
            {(["funcionalidades", "templates", "downloads", "atualizacoes"] as TabId[]).map((id) => (
              <button key={id} type="button" onClick={() => navigate(id)} className="text-left text-[10px] text-muted-foreground hover:text-foreground">
                {copy.nav[id]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{copy.footer.resources}</p>
          <div className="mt-2 grid gap-1">
            {docs.slice(0, 4).map((doc: DocPage) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => navigate("documentacao", doc.id)}
                className="text-left text-[10px] text-muted-foreground hover:text-foreground"
              >
                {doc.title}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{copy.footer.project}</p>
          <div className="mt-2 grid gap-1">
            {(["sobre", "contato"] as TabId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className="text-left text-[10px] text-muted-foreground hover:text-foreground"
              >
                {copy.nav[id]}
              </button>
            ))}
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground">
              <Github className="h-3 w-3" /> GitHub
            </a>
            <a href={ISSUES_URL} target="_blank" rel="noreferrer" className="text-[10px] text-muted-foreground hover:text-foreground">
              Issues
            </a>
            <a href={LICENSE_URL} target="_blank" rel="noreferrer" className="text-[10px] text-muted-foreground hover:text-foreground">
              {copy.footer.license}
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1 px-4 py-3 text-[9px] text-muted-foreground sm:flex-row sm:px-6">
          <span>{copy.footer.made}</span>
          <span className="flex items-center gap-2">
            <a href={RELEASES_PAGE_URL} target="_blank" rel="noreferrer" className="hover:text-foreground">
              GitHub Releases
            </a>
            <span className="text-border">|</span>
            <a href={LICENSE_URL} target="_blank" rel="noreferrer" className="hover:text-foreground">
              MIT
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
