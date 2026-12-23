import Link from "next/link";
import profileImage from "@/assets/images/portfolio.jpg";
import { GithubIcon, LinkedinIcon, XIcon, InstagramIcon } from "./icons";

const Intro = () => {
  const socialLinks = [
    {
      href: "https://github.com/diksipav",
      icon: GithubIcon,
      label: "GitHub",
    },
    {
      href: "https://www.linkedin.com/in/diksipav/",
      icon: LinkedinIcon,
      label: "LinkedIn",
    },
    {
      href: "https://x.com/diksipav",
      icon: XIcon,
      label: "X (Twitter)",
    },
    {
      href: "https://www.instagram.com/diksipav/",
      icon: InstagramIcon,
      label: "Instagram",
    },
  ];

  return (
    <div className="flex flex-col items-start">
      <img
        src={profileImage.src}
        alt="Dijana Pavlovic profile image"
        className="w-[140px] h-[140px] rounded-full mb-8 shadow-[0_4px_8px_0_rgba(0,0,0,0.2),0_6px_20px_0_rgba(0,0,0,0.19)]"
      />

      <div className="mb-4">
        <h1>Software Engineer</h1>
        <p className="text-md mb-4">
          Former (and maybe future) electronics engineer.
        </p>
        <p className="text-md mb-4">Endlessly curious.</p>
        <p className="text-md  mb-4">
          Here, I share my software journey and my insights on all things{" "}
          <Link
            href="/blog"
            className={`text-md hover:cursor-pointer text-primary hover:border-primary`}
          >
            tech
          </Link>
          .
        </p>
        <p className="text-md mb-4">
          I love nature and anything that gets me outside.
        </p>
        <p className="text-md mb-4 mt-10 font-medium">
          On Dec 23, 2026, I started{" "}
          <Link
            href="/journal"
            className={`text-md font-medium hover:cursor-pointer text-primary hover:border-primary`}
          >
            a journal
          </Link>{" "}
          to track my progress each day.
          <br />
          If you’re a hiring manager or looking to grow your tech team,
          give it a look.
        </p>
      </div>

      {/* Social Links */}
      <div className="flex gap-4">
        {socialLinks.map((social) => (
          <a
            key={social.label}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-muted-foreground border-none hover:border-none hover:opacity-80 transition-all"
            aria-label={social.label}
          >
            <social.icon />
          </a>
        ))}
      </div>
    </div>
  );
};

export default Intro;
