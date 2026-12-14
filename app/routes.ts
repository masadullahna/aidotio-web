import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/site-layout.tsx", [
    index("routes/landing.tsx"),
    layout("routes/guest-only.tsx", [
      route("sign-in", "routes/sign-in.tsx"),
      route("sign-up", "routes/sign-up.tsx"),
    ]),
    layout("routes/require-auth.tsx", [
      route("dashboard", "routes/dashboard.tsx"),
      route("profile", "routes/profile.tsx"),
      route("projects/new", "routes/new-project.tsx"),
      route("projects/:id", "routes/project.tsx"),
      route("projects/:id/documents", "routes/project-documents.tsx"),
    ]),
  ]),
  route("projects/:id/chat", "routes/project-chat.tsx"),
] satisfies RouteConfig;
