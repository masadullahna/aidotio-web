import type { FC } from "react";
import type { Route } from "./+types/home";
import ThemeProvider from "../context/ThemeProvider";
import AuthProvider from "../context/AuthProvider";
import Dashboard from "../components/Dashboard";

/** Page title and description. */
export function meta({}: Route.MetaArgs) {
  return [
    { title: "AIdotIO | RAG Assistant" },
    {
      name: "description",
      content: "RAG Assistant grounded in verified documents",
    },
  ];
}

/** Home route: wraps the dashboard in the theme and auth providers. */
const Home: FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Dashboard />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default Home;
