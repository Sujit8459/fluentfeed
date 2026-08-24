import { NavLink } from "react-router-dom";
import { cn } from "../utils/cn";

const LINKS = [
  { to: "/partners", label: "Find Partners" },
  { to: "/connections", label: "Connections" },
  { to: "/profile", label: "Profile" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-nav">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-primary">
            <span className="font-heading text-xs font-bold text-white">FF</span>
          </div>
          <span className="font-heading text-[15px] font-bold text-white">FluentFeed</span>
        </NavLink>

        <nav className="hidden items-center gap-1 sm:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "rounded-control px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                  isActive ? "bg-white/10 text-white" : "text-white/60 hover:text-white"
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <NavLink
          to="/partners"
          className="sm:hidden rounded-control bg-primary px-3.5 py-2 text-xs font-semibold text-white"
        >
          Find Partners
        </NavLink>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t border-white/10 px-5 py-2 sm:hidden">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              cn(
                "shrink-0 rounded-control px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                isActive ? "bg-white/10 text-white" : "text-white/50"
              )
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
