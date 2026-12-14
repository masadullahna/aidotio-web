import type { FC } from "react";
import { Outlet } from "react-router";
import ThemeProvider from "../context/ThemeProvider";
import AuthProvider from "../context/AuthProvider";
import Header from "../components/Header";
import Footer from "../components/Footer";

/**
 * Shared shell for the landing, sign-in, sign-up, dashboard and profile pages:
 * providers, the shared header and footer limited to max-w-7xl, and a body limited to max-w-5xl.
 */
const SiteLayout: FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-paper dark:bg-ink text-ink dark:text-paper font-mono">
          <Header />
          <main className="flex-1 w-full max-w-5xl mx-auto px-6">
            <Outlet />
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default SiteLayout;
