import { readFile } from "fs/promises";
import { join } from "path";
import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import type { Metadata } from "next";
import Layout from "@/components/Layout";
import markdownComponents from "@/components/markdownComponents";

export const metadata: Metadata = {
  title: "Journal | Dijana Pavlovic",
  description: "My journey toward systems / backend engineering.",
};

async function getCoverLetter() {
  try {
    const filePath = join(process.cwd(), "public/content/journal.md");
    const content = await readFile(filePath, "utf-8");
    return content;
  } catch (error) {
    console.error("Error loading journal page:", error);
    return "";
  }
}

export default async function CoverLetterPage() {
  const content = await getCoverLetter();

  return (
    <Layout>
      <article className="prose prose-invert dark:prose-dark lg:prose-xl max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeSlug]}
          components={markdownComponents}
        >
          {content}
        </ReactMarkdown>
      </article>
    </Layout>
  );
}
