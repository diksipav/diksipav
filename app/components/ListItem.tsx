import Link from "next/link";

interface ListItemProps {
  title: string;
  href: string;
  date: string;
  tags?: string;
}

// A bulleted entry: title link on the first line, "date • #tags" below it.
// Render inside a <ul>.
const ListItem = ({ title, href, date, tags }: ListItemProps) => {
  const isExternal = /^https?:\/\//.test(href);
  const tagList = tags?.split(/[\s,]+/).filter(Boolean).join(", ");
  const linkClass =
    "px-0 text-foreground underline underline-offset-4 decoration-1 border-none hover:border-none hover:opacity-80 transition-opacity";

  return (
    <li className="text-base">
      {isExternal ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {title}
        </a>
      ) : (
        <Link href={href} className={linkClass}>
          {title}
        </Link>
      )}
      <p className="text-[calc(0.8rem+2px)] mt-2 mb-0 leading-normal text-[#ababab]">
        <time>{date}</time>
        {tagList && <> • {tagList}</>}
      </p>
    </li>
  );
};

export default ListItem;
