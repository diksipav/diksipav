"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/blog", label: "blog" },
  { href: "/projects", label: "projects" },
  { href: "/cover-letter", label: "cover letter" },
  // { href: "/photos", label: "photos" },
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
          className={`text-md hover:cursor-pointer ${
            isActive(href) ? "font-bold" : "font-medium"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};

export default Nav;
