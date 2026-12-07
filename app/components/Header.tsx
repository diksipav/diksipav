import Link from "next/link";
import Layout from "./Layout";
import Nav from "./Nav";

const Header = () => {
  return (
    <header className="relative z-20">
      <Layout className="pt-8 pb-10 md:pt-12 md:pb-14">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <Link
            href="/"
            className="font-monospace text-[20px] leading-7 font-bold px-0 border-b-0 hover:border-b-0"
          >
            dijana pavlović
          </Link>
          <Nav />
        </div>
      </Layout>
    </header>
  );
};

export default Header;
