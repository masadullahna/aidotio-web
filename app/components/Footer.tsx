import type { FC } from "react";

/** Site footer: full-width border, content limited to max-w-7xl. */
const Footer: FC = () => (
  <footer className="border-t border-gray-300 dark:border-gray-700">
    <div className="max-w-7xl mx-auto px-6 py-8 text-xs text-gray-500">
      © {new Date().getFullYear()} AIdotIO
    </div>
  </footer>
);

export default Footer;
