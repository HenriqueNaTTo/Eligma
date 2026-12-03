import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  Github,
  Globe2,
  Moon,
  Sparkles,
  Sun,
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
} from "./data";
import { DOCS, updatesFor, type DocPage } from "./docs";
import { LOCALES, NAV_TABS, SITE, parseHash, tabHref, type Locale, type TabId } from "./site";
import { AppPreview, type PreviewVariant } from "./components/AppPreview";
import { cn } from "@/lib/utils";

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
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
    <div ref={ref} className={cn("landing-reveal", className)} style={{ transitionDelay: `${delay}ms` }}>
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
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">{eyebrow}</p>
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
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const navigate = (tab: TabId, doc?: string | null) => {
    const hash = doc ? `#documentacao/${doc}` : tabHref(tab);
    if (window.location.hash === hash) return;
    window.location.hash = hash;
  };
  return { tab: route.tab, doc: route.doc, navigate };
}

export function LandingApp() {
  const { locale, setLocale } = useLocale();
  const { dark, toggle } = useSiteTheme();
  const { tab, doc, navigate } = useRoute();
  const copy = SITE[locale];

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <Header
        copy={copy}
        tab={tab}
        locale={locale}
        setLocale={setLocale}
        dark={dark}
        toggleTheme={toggle}
        navigate={navigate}
      />
      <main className="flex-1">
        {tab === "principal" ? <HomePage copy={copy} navigate={navigate} /> : null}
        {tab === "funcionalidades" ? <FeaturesPage copy={copy} navigate={navigate} /> : null}
        {tab === "templates" ? <TemplatesPage copy={copy} navigate={navigate} /> : null}
        {tab === "downloads" ? <DownloadsPage copy={copy} /> : null}
        {tab === "documentacao" ? <DocsPage copy={copy} locale={locale} doc={doc} navigate={navigate} /> : null}
        {tab === "sobre" ? <AboutPage copy={copy} /> : null}
        {tab === "contato" ? <ContactPage copy={copy} /> : null}
      </main>
      <Footer copy={copy} navigate={navigate} locale={locale} />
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
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="landing-header sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl"
      data-scrolled={scrolled}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <a
          href="#principal"
          className="flex shrink-0 items-center gap-2"
          onClick={(event) => {
            event.preventDefault();
            navigate("principal");
          }}
        >
          <span className="grid h-7 w-7 place-items-center border border-border bg-card">
            <AppMark className="h-4 w-4" />
          </span>
          <span className="text-[13px] font-semibold tracking-tight">Eligma</span>
          <span className="border border-primary/30 bg-primary/10 px-1 py-0.5 text-[8px] font-medium uppercase tracking-wide text-primary">
            v{APP_VERSION}
          </span>
        </a>

        <nav className="ml-4 hidden items-center gap-0.5 md:flex">
          {NAV_TABS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => navigate(id)}
              className={cn(
                "px-2.5 py-1.5 text-[12px] transition-colors",
                tab === id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {copy.nav[id]}
            </button>
          ))}
        </nav>

        <select
          aria-label="Navegação"
          value={tab}
          onChange={(event) => navigate(event.target.value as TabId)}
          className="ml-auto h-8 max-w-[130px] border border-border bg-background px-1.5 text-[11px] text-muted-foreground md:hidden"
        >
          {NAV_TABS.map((id) => (
            <option key={id} value={id}>
              {copy.nav[id]}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <div className="hidden items-center gap-0.5 border border-border px-1 sm:flex">
            <Globe2 className="h-3 w-3 text-muted-foreground" />
            <select
              aria-label={copy.language}
              value={locale}
              onChange={(event) => setLocale(event.target.value as Locale)}
              className="h-6 bg-transparent text-[10px] text-muted-foreground outline-none"
            >
              {LOCALES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-8 w-8 place-items-center text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="Alternar tema"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="grid h-8 w-8 place-items-center text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="GitHub"
          >
            <Github className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => navigate("downloads")}
            className="landing-cta ml-1 hidden h-8 items-center gap-1.5 bg-primary px-3 text-[11px] font-medium text-primary-foreground sm:flex"
          >
            <Download className="h-3.5 w-3.5" />
            {copy.download}
          </button>
        </div>
      </div>
    </header>
  );
}

function HomePage({ copy, navigate }: { copy: (typeof SITE)[Locale]; navigate: (tab: TabId, doc?: string | null) => void }) {
  const [preview, setPreview] = useState<PreviewVariant>("game");

  return (
    <>
      <section className="landing-canvas relative overflow-hidden border-b border-border">
        <div className="landing-hero-glow pointer-events-none absolute -right-40 -top-52 h-[560px] w-[560px]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,hsl(var(--canvas))_0%,transparent_18%,transparent_82%,hsl(var(--canvas))_100%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-20">
          <div className="landing-enter">
            <div className="mb-4 inline-flex items-center gap-2 border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-medium text-primary">
              <Sparkles className="h-3 w-3" />
              {copy.hero.badge}
            </div>
            <h1 className="text-balance text-[38px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl lg:text-[58px]">
              {copy.hero.titleA}{" "}
              <span className="bg-gradient-to-r from-primary via-[#60a5fa] to-[#a855f7] bg-clip-text text-transparent">
                {copy.hero.titleB}
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
              {copy.hero.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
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
            <p className="mt-3 text-[10px] text-muted-foreground">{copy.hero.note}</p>
          </div>

          <div className="landing-enter-scale">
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
                  className={cn(
                    "border px-2 py-1 text-[10px] transition-colors",
                    preview === id
                      ? "border-primary/50 bg-primary/10 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
              <span className="ml-auto text-[9px] text-muted-foreground">{copy.preview.label}</span>
            </div>
            <AppPreview variant={preview} labels={copy.preview} />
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
            <div key={copy.stats[index]} className="px-4 py-5 text-center first:pl-0 last:pr-0">
              <p className="text-2xl font-semibold tracking-tight text-foreground">{stat.value}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                {copy.stats[index]}
              </p>
            </div>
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
              <Reveal key={feature.id} delay={index * 40}>
                <div className="h-full bg-background p-5">
                  <span
                    className="grid h-8 w-8 place-items-center border"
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
          <Reveal>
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
          <Reveal delay={80}>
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
            <Reveal key={template.id} delay={index * 50}>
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
      className="landing-lift group flex flex-col overflow-hidden border border-border bg-background text-left"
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
      <div className="border-t border-border p-3">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-medium">{name.name}</p>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </div>
        <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-muted-foreground">{name.description}</p>
        <span className="mt-2 inline-block border border-border px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-muted-foreground">
          {template.mode === "game" ? "Jogo" : "Web"}
        </span>
      </div>
    </button>
  );
}

function FeaturesPage({ copy, navigate }: { copy: (typeof SITE)[Locale]; navigate: (tab: TabId, doc?: string | null) => void }) {
  return (
    <>
      <PageHero
        eyebrow={copy.featuresSection.eyebrow}
        title={copy.featuresSection.title}
        subtitle={copy.featuresSection.subtitle}
      />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            const item = copy.features[feature.id];
            return (
              <Reveal key={feature.id} delay={index * 30}>
                <div className="h-full bg-background p-5">
                  <span
                    className="grid h-8 w-8 place-items-center border"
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

        <Reveal className="mt-10">
          <div className="border border-border">
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Formatos de saída
              </span>
              <span className="text-[9px] text-muted-foreground">1 clique · tudo local</span>
            </div>
            <div className="divide-y divide-border">
              {[
                ["PNG", "1× · 2× · 3× · 4× · fundo transparente"],
                ["SVG", "Vetor com gradientes, textos e imagens"],
                ["HTML + CSS", "Página autônoma, posições resolvidas"],
                ["Tailwind", "Classes utilitárias + CDN"],
                ["Atlas JSON", "Sprites, pivô central e 9-slice"],
                ["Projeto JSON", "Documento .eligma completo"],
              ].map(([format, description]) => (
                <div key={format} className="grid grid-cols-[110px_1fr] items-center gap-3 px-4 py-2 text-[11px]">
                  <span className="font-mono text-foreground">{format}</span>
                  <span className="text-muted-foreground">{description}</span>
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

function TemplatesPage({ copy, navigate }: { copy: (typeof SITE)[Locale]; navigate: (tab: TabId, doc?: string | null) => void }) {
  return (
    <>
      <PageHero
        eyebrow={copy.templatesSection.eyebrow}
        title={copy.templatesSection.title}
        subtitle={copy.templatesSection.subtitle}
      />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((template, index) => (
            <Reveal key={template.id} delay={index * 40}>
              <TemplateCard copy={copy} template={template} onClick={() => navigate("downloads")} />
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center text-[10px] text-muted-foreground">
          Os templates abrem no Eligma. Baixe o app para editar e exportar.
        </p>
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

function DownloadsPage({ copy }: { copy: (typeof SITE)[Locale] }) {
  return (
    <>
      <PageHero
        eyebrow={copy.downloadsSection.eyebrow}
        title={copy.downloadsSection.title}
        subtitle={copy.downloadsSection.subtitle}
      />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-2 sm:grid-cols-3">
          {PLATFORMS.map((platform) => {
            const Icon = platform.icon;
            return (
              <div key={platform.id} className="border border-border bg-background p-5">
                <span className="grid h-9 w-9 place-items-center border border-border bg-card text-foreground">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-[13px] font-semibold">{copy.platforms[platform.id]}</h3>
                <p className="mt-1 text-[10px] text-muted-foreground">{platform.formats.join(" · ")}</p>
                <a
                  href={RELEASES_PAGE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="landing-cta mt-4 flex h-8 items-center justify-center gap-1.5 bg-primary text-[11px] font-medium text-primary-foreground"
                >
                  <Download className="h-3.5 w-3.5" /> {copy.downloadsSection.button}
                </a>
              </div>
            );
          })}
        </div>
        <div className="mt-4 border border-border bg-[hsl(var(--sidebar))] p-4">
          <p className="text-[11px] leading-relaxed text-muted-foreground">{copy.downloadsSection.note}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
            <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
              GitHub Releases <ExternalLink className="h-3 w-3" />
            </a>
            <span className="flex items-center gap-1">
              <Check className="h-3 w-3 text-emerald-500" /> sem conta
            </span>
            <span className="flex items-center gap-1">
              <Check className="h-3 w-3 text-emerald-500" /> sem telemetria
            </span>
            <span className="flex items-center gap-1">
              <Check className="h-3 w-3 text-emerald-500" /> projetos .eligma
            </span>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-[13px] font-semibold">Depois de instalar</h2>
          <ol className="mt-2 grid gap-2 sm:grid-cols-3">
            {[
              ["1", "Abra o Eligma", "O autosave começa vazio ou restaura o último projeto."],
              ["2", "Escolha um template", "HUD, menu, landing, dashboard ou app mobile."],
              ["3", "Exporte", "PNG, SVG, HTML, Tailwind ou atlas 9-slice."],
            ].map(([step, title, body]) => (
              <li key={step} className="border border-border bg-background p-3">
                <span className="text-[10px] font-mono text-primary">{step}</span>
                <p className="mt-1 text-[11px] font-medium">{title}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

function PageHero({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <section className="landing-canvas border-b border-border px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-balance text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{title}</h1>
        <p className="mt-3 text-balance text-[12px] leading-relaxed text-muted-foreground">{subtitle}</p>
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
  const active = pages.find((page) => page.id === doc) ?? pages[0];
  const showUpdates = doc === "atualizacoes";

  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {copy.docsSection.eyebrow}
        </p>
        <nav className="grid gap-0.5">
          {pages.map((page) => (
            <button
              key={page.id}
              type="button"
              onClick={() => navigate("documentacao", page.id)}
              className={cn(
                "flex items-center gap-1.5 px-2 py-1.5 text-left text-[11px]",
                !showUpdates && active.id === page.id
                  ? "bg-primary/15 text-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <ChevronRight className="h-3 w-3" /> {page.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigate("documentacao", "atualizacoes")}
            className={cn(
              "flex items-center gap-1.5 px-2 py-1.5 text-left text-[11px]",
              showUpdates ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <ChevronRight className="h-3 w-3" /> {copy.updatesSection.title}
          </button>
        </nav>
        {locale !== "pt" && locale !== "en" ? (
          <p className="mt-3 border border-border bg-background px-2 py-1.5 text-[9px] leading-snug text-muted-foreground">
            Docs em inglês para este idioma. A interface do site está traduzida.
          </p>
        ) : null}
        <div className="mt-4 border border-border bg-background p-2">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Precisa de ajuda?</p>
          <a
            href={ISSUES_NEW_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
          >
            {copy.contactSection.newIssue} <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </aside>

      <div className="min-w-0">
        {showUpdates ? (
          <UpdatesPage copy={copy} locale={locale} />
        ) : (
          <article className="max-w-3xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{copy.docsSection.eyebrow}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">{active.title}</h1>
            <p className="mt-1 text-[12px] text-muted-foreground">{active.summary}</p>
            <div className="mt-6 space-y-6">
              {active.sections.map((section) => (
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
                onClick={() => navigate("principal")}
                className="text-[10px] text-muted-foreground hover:text-foreground"
              >
                {copy.backHome}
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
        )}
      </div>
    </section>
  );
}

function UpdatesPage({ copy, locale }: { copy: (typeof SITE)[Locale]; locale: Locale }) {
  const updates = updatesFor(locale);
  return (
    <article className="max-w-3xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{copy.updatesSection.eyebrow}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">{copy.updatesSection.title}</h1>
      <p className="mt-1 text-[12px] text-muted-foreground">{copy.updatesSection.subtitle}</p>
      <div className="mt-6 space-y-4">
        {updates.map((update) => (
          <div key={update.version} className="border border-border bg-background p-4">
            <div className="flex items-center gap-2">
              <span className="border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[9px] font-medium text-primary">
                v{update.version}
              </span>
              <span className="text-[10px] text-muted-foreground">{update.date}</span>
            </div>
            <h2 className="mt-2 text-[13px] font-semibold">{update.title}</h2>
            <ul className="mt-2 space-y-1">
              {update.notes.map((note) => (
                <li key={note} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" /> {note}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}

function AboutPage({ copy }: { copy: (typeof SITE)[Locale] }) {
  return (
    <>
      <PageHero eyebrow={copy.aboutSection.eyebrow} title={copy.aboutSection.title} subtitle={copy.aboutSection.stack} />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="space-y-4">
          {copy.aboutSection.body.map((paragraph) => (
            <p key={paragraph} className="text-[12px] leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </div>
        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          {[
            ["Local-first", "Arquivos e autosave no seu computador."],
            ["Aberto", "Código e issues no GitHub."],
            ["Feito para desenhar", "Atalhos e canvas inspirados em editores visuais."],
          ].map(([title, body]) => (
            <div key={title} className="border border-border bg-background p-3">
              <p className="text-[11px] font-medium">{title}</p>
              <p className="mt-1 text-[10px] leading-snug text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3 text-[10px]">
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
            <Github className="h-3 w-3" /> GitHub
          </a>
          <a href={LICENSE_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
            {copy.footer.license} <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </section>
    </>
  );
}

function ContactPage({ copy }: { copy: (typeof SITE)[Locale] }) {
  return (
    <>
      <PageHero eyebrow={copy.contactSection.eyebrow} title={copy.contactSection.title} subtitle={copy.contactSection.body} />
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="grid gap-2 sm:grid-cols-2">
          <a
            href={ISSUES_URL}
            target="_blank"
            rel="noreferrer"
            className="landing-lift border border-border bg-background p-4"
          >
            <p className="text-[12px] font-medium">{copy.contactSection.issues}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">Bugs, ideias e pedidos de recurso.</p>
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] text-primary">
              GitHub <ArrowUpRight className="h-3 w-3" />
            </span>
          </a>
          <a
            href={ISSUES_NEW_URL}
            target="_blank"
            rel="noreferrer"
            className="landing-lift border border-border bg-background p-4"
          >
            <p className="text-[12px] font-medium">{copy.contactSection.newIssue}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">Anexe um print ou um arquivo .eligma.</p>
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] text-primary">
              GitHub <ArrowUpRight className="h-3 w-3" />
            </span>
          </a>
        </div>
        <div className="mt-4 border border-border bg-[hsl(var(--sidebar))] p-4 text-[10px] leading-relaxed text-muted-foreground">
          O Eligma é um projeto aberto e local-first. Não há conta, servidor de projetos ou analytics.
          Se você quer contribuir com traduções, templates ou o editor, abra uma issue.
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
            {(["funcionalidades", "templates", "downloads"] as TabId[]).map((id) => (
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
