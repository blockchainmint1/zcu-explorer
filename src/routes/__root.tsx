import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { Logo } from "@/components/Logo";
import { SearchBar } from "@/components/SearchBar";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TXC Explorer — TEXITcoin Block Explorer" },
      {
        name: "description",
        content:
          "Browse blocks, transactions, and addresses on the TEXITcoin (TXC) network.",
      },
      { name: "author", content: "TXC Explorer" },
      { property: "og:title", content: "TXC Explorer — TEXITcoin Block Explorer" },
      {
        property: "og:description",
        content:
          "Browse blocks, transactions, and addresses on the TEXITcoin (TXC) network.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "TXC Explorer — TEXITcoin Block Explorer" },
      { name: "description", content: "TEXITcoin Explorer allows users to view and analyze TEXITcoin blockchain data." },
      { property: "og:description", content: "TEXITcoin Explorer allows users to view and analyze TEXITcoin blockchain data." },
      { name: "twitter:description", content: "TEXITcoin Explorer allows users to view and analyze TEXITcoin blockchain data." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f5cdd10e-2bdf-4ed6-acac-aa956f8892b6/id-preview-7ddd7515--97d01727-97c2-46ad-bb3c-6b20ff557eeb.lovable.app-1781434145103.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f5cdd10e-2bdf-4ed6-acac-aa956f8892b6/id-preview-7ddd7515--97d01727-97c2-46ad-bb3c-6b20ff557eeb.lovable.app-1781434145103.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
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
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <SiteHeader />
        <main className="flex-1">
          {/* Required: nested routes render here. */}
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}

function SiteHeader() {
  const router = useRouter();
  const isHome = router.state.location.pathname === "/";
  return (
    <header className="border-b border-border bg-card/60 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <Logo />
          <span className="hidden sm:inline text-[10px] tracking-[0.18em] uppercase text-muted-foreground border-l border-border pl-3">
            Block Explorer
          </span>
        </Link>
        {!isHome && (
          <div className="flex-1 max-w-xl ml-2">
            <SearchBar />
          </div>
        )}
        <nav className="ml-auto flex items-center gap-5 text-sm text-muted-foreground">
          <a
            href="https://texitcoin.org/build"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground transition-colors hidden sm:inline"
          >
            API
          </a>
          <a
            href="https://texitcoin.org"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground transition-colors hidden sm:inline"
          >
            texitcoin.org
          </a>
        </nav>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border mt-16">
      <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-3">
        <span>
          Data from{" "}
          <a
            href="https://mempool.texitcoin.org"
            target="_blank"
            rel="noreferrer"
            className="text-foreground hover:text-primary"
          >
            mempool.texitcoin.org
          </a>
        </span>
        <span className="font-mono">Mined in Texas · 3-min blocks</span>
      </div>
    </footer>
  );
}
