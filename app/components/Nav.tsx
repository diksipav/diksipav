"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/blog", label: "blog" },
  { href: "/projects", label: "projects" },
  { href: "/cover-letter", label: "cover letter" },
];

const Nav = () => {
  const pathname = usePathname();
  const isActive = (path: string) =>
    pathname === path || pathname === `${path}/`;

  return (
    <nav className="flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-1">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          // The underline is always there but transparent; it fades in on
          // hover and stays visible on the active page. border-none replaces
          // the global link hover border, so only one line ever shows.
          className={`text-md font-medium hover:cursor-pointer whitespace-nowrap border-none hover:border-none underline underline-offset-[5px] decoration-1 transition-[text-decoration-color] duration-200 ease-in-out ${
            isActive(href)
              ? "decoration-current"
              : "decoration-transparent hover:decoration-current"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};

export default Nav;
