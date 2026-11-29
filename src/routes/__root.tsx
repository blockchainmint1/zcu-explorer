import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
} from "@tanstack/react-router";
import { FeedError, ResourceNotFound } from "@/components/RouteFeedback";
import { ZCU_UPSTREAM } from "@/lib/zcu-config";
import appCss from "../styles.css?url";
import { Logo } from "@/components/Logo";
import { SearchBar } from "@/components/SearchBar";
import { ThemeToggle } from "@/components/ThemeToggle";

const themeScript = `!function(){try{var t=localStorage.getItem("theme");if(t==="light"){document.documentElement.classList.remove("dark")}else{document.documentElement.classList.add("dark")}}catch(e){document.documentElement.classList.add("dark")}}();`;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ZCU Explorer — Zero Chill Units" },
      {
        name: "description",
        content:
          "Observe Zero Chill Units blocks, transactions, accounts, gas, miners, and protocol activity in real time.",
      },
      { property: "og:title", content: "ZCU Explorer — Zero Chill Units" },
      {
        property: "og:description",
        content: "Real-time protocol observation for the Zero Chill Units network.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,800&family=Barlow:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap",
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: ResourceNotFound,
  errorComponent: FeedError,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col bg-background/95 text-foreground">
        <SiteHeader />
        <main className="flex-1">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}

const nav = [
  ["/mempool", "Mempool"],
  ["/movement", "Movement"],
  ["/network", "Network"],
  ["/richlist", "Richlist"],
  ["/markets", "Markets"],
  ["/api", "API"],
] as const;

function SiteHeader() {
  const router = useRouter();
  const isHome = router.state.location.pathname === "/";
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-2">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>
        {!isHome && (
          <div className="mx-2 hidden max-w-md flex-1 lg:block">
            <SearchBar />
          </div>
        )}
        <div className="ml-auto md:order-2">
          <ThemeToggle />
        </div>
        <nav className="order-3 flex w-full items-center gap-4 overflow-x-auto border-t border-border py-2 text-[10px] font-semibold uppercase text-muted-foreground md:order-2 md:ml-auto md:w-auto md:border-0 md:py-0 md:text-xs">
          {nav.map(([to, label]) => (
            <Link
              key={to}
              to={to}
              className="shrink-0 transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-card/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-4">
        <div className="space-y-3 sm:col-span-2">
          <Logo />
          <p className="max-w-md text-sm text-muted-foreground">
            Real-time protocol observation for Zero Chill Units. Built for players, builders,
            miners, and the relentlessly curious.
          </p>
          <p className="text-xs text-muted-foreground">
            Part of the{" "}
            <a
              href="https://honest.money"
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              honest.money ecosystem
            </a>
            .
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            Data from{" "}
            <a
              href={ZCU_UPSTREAM}
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              mempool.zerochill.com
            </a>
          </p>
        </div>
        <FooterGroup
          title="Explore"
          links={[
            ["/mempool", "Mempool"],
            ["/movement", "Movement"],
            ["/network", "Network"],
            ["/richlist", "Richlist"],
            ["/markets", "Markets"],
            ["/api", "API"],
          ]}
        />
        <div className="space-y-3">
          <div className="label-eyebrow">More</div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a
                href="https://zerochill.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary"
              >
                zerochill.com
              </a>
            </li>
            <li>
              <Link to="/claim" className="hover:text-primary">
                Address directory
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-primary">
                Privacy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-primary">
                Terms
              </Link>
            </li>
            <li>
              <a
                href="https://honest.money/manifesto"
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary"
              >
                Manifesto
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-3 font-mono text-[10px] uppercase text-muted-foreground">
          <span>© 2026 Zero Chill Units Explorer</span>
          <span className="text-primary">Public ZCU data</span>
        </div>
      </div>
    </footer>
  );
}

function FooterGroup({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="space-y-3">
      <div className="label-eyebrow">{title}</div>
      <ul className="space-y-2 text-sm text-muted-foreground">
        {links.map(([to, label]) => (
          <li key={to}>
            <Link to={to} className="hover:text-primary">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
