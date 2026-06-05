import { useEffect, useRef, useState } from "react";
import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useAuth } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { useTranslation } from "react-i18next";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import { FloatingDonateButton } from "@/components/FloatingDonateButton";
import { FloatingShareBar } from "@/components/FloatingShareBar";
import { FooterNewsletter } from "@/components/FooterNewsletter";
import { useTheme } from "@/hooks/useTheme";

// Pages
import Home from "./pages/home";
import Mission from "./pages/mission";
import Donation from "./pages/donation";
import Calendar from "./pages/calendar";
import Groups from "./pages/groups";
import News from "./pages/news";
import Events from "./pages/events";
import Associations from "./pages/associations";
import Live from "./pages/live";
import Predictions from "./pages/predictions";
import Betting from "./pages/betting";
import Sponsorships from "./pages/sponsorships";
import Blog from "./pages/blog";
import Profile from "./pages/profile";
import Admin from "./pages/admin";
import Partners from "./pages/partners";
import Contact from "./pages/contact";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
    socialButtonsVariant: "iconButton" as const,
  },
  variables: {
    colorPrimary: "#39FF14",
    colorForeground: "#f2f2f2",
    colorMutedForeground: "#9ca3af",
    colorDanger: "#E63946",
    colorBackground: "#0a0f0a",
    colorInput: "#111a11",
    colorInputForeground: "#f2f2f2",
    colorNeutral: "#2d3a2d",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#0d1a0d] border border-[#1e3a1e] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-2xl shadow-black/60",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-white font-display tracking-wide",
    headerSubtitle: "text-gray-400",
    socialButtonsBlockButtonText: "text-gray-200",
    formFieldLabel: "text-gray-300",
    footerActionLink: "text-[#39FF14] hover:text-[#2dd10f]",
    footerActionText: "text-gray-400",
    dividerText: "text-gray-500",
    identityPreviewEditButton: "text-[#39FF14]",
    formFieldSuccessText: "text-[#39FF14]",
    alertText: "text-red-400",
    logoBox: "flex justify-center py-2",
    logoImage: "h-10 w-auto",
    socialButtonsBlockButton: "border border-[#2d3a2d] bg-[#111a11] hover:bg-[#1a2a1a] text-white",
    formButtonPrimary: "bg-[#39FF14] text-black hover:bg-[#2dd10f] font-semibold",
    formFieldInput: "bg-[#111a11] border-[#2d3a2d] text-white placeholder-gray-600",
    footerAction: "border-t border-[#1e3a1e]",
    dividerLine: "bg-[#1e3a1e]",
    alert: "bg-[#2a1010] border-red-900",
    otpCodeFieldInput: "bg-[#111a11] border-[#2d3a2d] text-white",
    formFieldRow: "gap-3",
    main: "gap-4",
  },
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedAdminRoute() {
  const { t } = useTranslation();
  const { isSignedIn, isLoaded } = useAuth();
  const [adminStatus, setAdminStatus] = useState<"loading" | "ok" | "forbidden" | "error">("loading");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    (async () => {
      // Cookie-based auth (Clerk __session). On a cold reload the session cookie
      // may still be refreshing, yielding a transient 401 — retry those a few
      // times. A 403 is a real "not an admin" verdict, so conclude immediately.
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          const r = await fetch("/api/admin/stats", { credentials: "include" });
          if (cancelled) return;
          if (r.ok) { setAdminStatus("ok"); return; }
          if (r.status === 403) { setAdminStatus("forbidden"); return; }
          // 401 or 5xx: transient — fall through to retry
        } catch {
          if (cancelled) return;
          // network failure — fall through to retry
        }
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
      // Retries exhausted without a definitive 403: this is a transient
      // session/service problem, not an authorization denial.
      if (!cancelled) setAdminStatus("error");
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn]);

  if (!isLoaded || (isSignedIn && adminStatus === "loading")) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        {t("admin.checking_access")}
      </div>
    );
  }
  if (!isSignedIn) {
    return <Redirect to={`${basePath}/sign-in`} />;
  }
  if (adminStatus === "forbidden") {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <p className="text-destructive text-xl font-bold">{t("admin.access_denied")}</p>
        <p className="text-muted-foreground text-sm">{t("admin.access_denied_hint")}</p>
      </div>
    );
  }
  if (adminStatus === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <p className="text-xl font-bold">{t("admin.connection_problem")}</p>
        <p className="text-muted-foreground text-sm">{t("admin.connection_problem_hint")}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          {t("admin.retry")}
        </button>
      </div>
    );
  }
  return <Admin />;
}

function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 pt-20">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 pt-20">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function UserSyncOnSignIn() {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const syncedForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn || !userId) {
      // Signed out: clear the guard so the next account also syncs.
      syncedForRef.current = null;
      return;
    }
    if (syncedForRef.current === userId) return;
    let cancelled = false;
    (async () => {
      // Hit a requireAuth endpoint once after sign-in so the backend records the
      // user in the `users` table (lazy sync). Cookie auth may briefly 401 on a
      // cold reload, so retry a few times before giving up silently.
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          const r = await fetch("/api/user/profile", { credentials: "include" });
          if (cancelled) return;
          if (r.ok || r.status === 403) { syncedForRef.current = userId; return; }
        } catch {
          if (cancelled) return;
        }
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, userId]);

  return null;
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Navbar />
      <FloatingShareBar />
      <main className="flex-1 pt-16">
        {children}
      </main>
      <FooterNewsletter />
      <FloatingDonateButton />
    </div>
  );
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/mission" component={Mission} />
        <Route path="/don" component={Donation} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/live" component={Live} />
        <Route path="/groups" component={Groups} />
        <Route path="/predictions" component={Predictions} />
        <Route path="/betting" component={Betting} />
        <Route path="/news" component={News} />
        <Route path="/events" component={Events} />
        <Route path="/associations" component={Associations} />
        <Route path="/sponsorships" component={Sponsorships} />
        <Route path="/partenaires" component={Partners} />
        <Route path="/contact" component={Contact} />
        <Route path="/blog" component={Blog} />
        <Route path="/profile" component={Profile} />
        <Route path="/admin" component={ProtectedAdminRoute} />
        <Route path="/sign-in/*?" component={SignInPage} />
        <Route path="/sign-up/*?" component={SignUpPage} />
        <Route component={() => (
          <div className="min-h-screen pt-24 px-4 container mx-auto flex items-center justify-center flex-col">
            <h1 className="text-6xl text-primary font-display mb-4">404</h1>
            <p className="text-muted-foreground text-xl">Page introuvable</p>
          </div>
        )} />
      </Switch>
    </AppLayout>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Bienvenue sur Sport Pour Tous",
            subtitle: "Connectez-vous pour pronostiquer et interagir",
          },
        },
        signUp: {
          start: {
            title: "Rejoignez Sport Pour Tous",
            subtitle: "Créez votre compte et participez à la communauté",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <UserSyncOnSignIn />
        <Router />
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function ThemeInitializer() {
  useTheme();
  return null;
}

function App() {
  return (
    <TooltipProvider>
      <ThemeInitializer />
      <WouterRouter base={basePath}>
        <ClerkProviderWithRoutes />
      </WouterRouter>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
