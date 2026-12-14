import type { FC } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/landing";
import { buttonVariants } from "../components/ui/button";
import { Card } from "../components/ui/card";

/** Page title and description. */
export function meta({}: Route.MetaArgs) {
  return [
    { title: "AIdotIO | Answers grounded in your documents" },
    {
      name: "description",
      content: "RAG Assistant grounded in verified documents, with source citations.",
    },
  ];
}

const FEATURES = [
  {
    title: "Grounded answers",
    body: "Every reply is built from your own documents, not guesswork.",
  },
  {
    title: "Source citations",
    body: "See the exact passages behind each answer and verify them in one click.",
  },
  {
    title: "Bring your documents",
    body: "Upload files, index them, and start asking questions right away.",
  },
];

const STEPS = [
  { n: "01", title: "Upload", body: "Add the documents you trust." },
  { n: "02", title: "Ask", body: "Chat in plain language." },
  { n: "03", title: "Verify", body: "Check the cited sources." },
];

/** Public landing page shown at `/`. */
const Landing: FC = () => {
  return (
    <>
          <section className="py-20 sm:py-28 text-center">
            <p className="inline-block text-xs font-medium px-3 py-1 rounded-full border border-gray-300 dark:border-gray-700 mb-6">
              RAG Assistant
            </p>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-tight">
              Answers you can <span className="text-accent">trace</span>
              <br />
              back to the source.
            </h1>
            <p className="mt-6 max-w-xl mx-auto text-sm sm:text-base text-gray-600 dark:text-gray-400">
              AIdotIO answers questions from your verified documents and shows
              you exactly where each answer came from.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <Link to="/dashboard" className={buttonVariants()}>
                Start chatting
              </Link>
              <a href="#how" className={buttonVariants({ variant: "secondary" })}>
                How it works
              </a>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-3 pb-20">
            {FEATURES.map((f) => (
              <Card key={f.title} className="p-5">
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{f.body}</p>
              </Card>
            ))}
          </section>

          <section id="how" className="pb-24">
            <h2 className="text-2xl font-bold mb-8">How it works</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {STEPS.map((s) => (
                <div key={s.n} className="border-t border-gray-300 dark:border-gray-700 pt-4">
                  <span className="text-accent font-bold text-sm">{s.n}</span>
                  <h3 className="font-semibold mt-1">{s.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{s.body}</p>
                </div>
              ))}
            </div>
          </section>
    </>
  );
};

export default Landing;
