import type { FC, ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import ThemeMenu from "./ThemeMenu";
import { LayoutDashboard, LogOut } from "lucide-react";
import { Button, buttonVariants } from "./ui/button";
import { cn } from "../lib/utils";

interface HeaderProps {
  /** Rendered before the logo, e.g. the sidebar toggle. */
  leading?: ReactNode;
  /** Fills the free space after the logo, e.g. a search bar. Wraps to its own row on small screens. */
  search?: ReactNode;
  /** Page-specific actions rendered before the theme menu and account area. */
  children?: ReactNode;
  /** No max width: the content spans the whole bar. Use on screens with a sidebar. Default false (max-w-7xl, centered). */
  fluid?: boolean;
  /** Show the logo. Default true. */
  logo?: boolean;
  /** Show the theme menu. Default true. */
  theme?: boolean;
  /** Show the sign-in / sign-up buttons or the account area. Default true. */
  account?: boolean;
}

/**
 * The one top bar for every page. The bar spans the full width; its content is limited to max-w-7xl
 * (1280px) and centered, unless `fluid` is set (screens with a sidebar). Every part is optional: leading, logo, search, actions, theme menu and account.
 */
const Header: FC<HeaderProps> = ({ leading, search, children, fluid = false, logo = true, theme = true, account = true }) => {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();

  const avatar = (
    <>
      <div className="size-9 md:size-10 shrink-0 rounded-full bg-accent flex items-center justify-center text-ink text-xs font-bold uppercase shadow-xs">
        {user?.username.slice(0, 2)}
      </div>
      <div className="hidden lg:block text-left">
        <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 leading-none">
          {user?.username}
        </p>
        <p className="text-[10px] text-gray-400 leading-none mt-0.5">{user?.email}</p>
      </div>
    </>
  );

  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 sm:px-6 py-3 sm:py-4 sticky top-0 z-20">
      <div className={`flex flex-wrap items-center justify-between gap-2 sm:gap-4 ${fluid ? "" : "max-w-7xl mx-auto"}`}>
      {(leading || logo) && (
        <div className="flex items-center gap-3 shrink-0">
          {leading}
          {logo && (
            <Link to="/" aria-label="AIdotIO home" className="flex items-center">
              <img src="/logo-mark.svg" alt="AIdotIO" className="h-8 w-auto md:hidden" />
              <img src="/logo-full.svg" alt="AIdotIO" className="hidden h-8 w-auto not-dark:md:block" />
              <img src="/logo-full-dark.svg" alt="AIdotIO" className="hidden h-8 w-auto dark:md:block" />
            </Link>
          )}
        </div>
      )}

      {search && <div className="order-last w-full md:order-none md:w-auto md:flex-1 min-w-0">{search}</div>}

      <div className="flex items-center gap-2 sm:gap-3 ml-auto">
        {children}

        {theme && <ThemeMenu />}

        {!account ? null : user ? (
          <div className="flex items-center gap-2 sm:gap-3 sm:pl-2 sm:border-l border-gray-200 dark:border-gray-800">
            {pathname !== "/dashboard" && (
              <Link to="/dashboard" aria-label="Go to Dashboard" title="Go to Dashboard" className={cn(buttonVariants({ size: "sm" }), "max-md:size-9 max-md:px-0")}>
                <LayoutDashboard className="w-4 h-4 md:hidden" />
                <span className="hidden md:inline">Go to Dashboard</span>
              </Link>
            )}
            <Link
              to="/profile"
              title="Edit Profile"
              className="flex items-center gap-2.5 text-left hover:opacity-80 transition"
            >
              {avatar}
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={signOut}
              title="Sign Out"
              aria-label="Sign out"
              className="hover:text-rose-600 dark:hover:text-rose-400"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/sign-in" className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "sm:min-w-24")}>
              Sign In
            </Link>
            <Link to="/sign-up" className={cn(buttonVariants({ size: "sm" }), "sm:min-w-24")}>
              Sign Up
            </Link>
          </div>
        )}
      </div>
      </div>
    </header>
  );
};

export default Header;
