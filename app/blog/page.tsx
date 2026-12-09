import { readFile } from "fs/promises";
import { join } from "path";
import { readdirSync } from "fs";
import { BlogFrontmatter } from "@/hooks/useBlogs";
import Layout from "@/components/Layout";
import ListItem from "@/components/ListItem";

// "2024-03-25" -> "March 25, 2024". UTC so the day doesn't shift by timezone.
const formatDate = (date: string) => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
};

type Blog = BlogFrontmatter & { slug: string };

async function getBlogs(): Promise<Blog[]> {
  try {
    const blogsPath = join(process.cwd(), "public/content/blogs");
    const files = readdirSync(blogsPath);
    const mdFiles = files.filter((file) => file.endsWith(".md"));

    const blogPromises = mdFiles.map(async (filename) => {
      try {
        const filePath = join(blogsPath, filename);
        const content = await readFile(filePath, "utf-8");

        // Extract frontmatter using regex
        const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
        if (!frontmatterMatch) return null;

        const frontmatterContent = frontmatterMatch[1];
        const frontmatter: Record<string, string> = {};

        frontmatterContent.split("\n").forEach((line) => {
          const [key, ...valueParts] = line.split(":");
          if (key && valueParts.length) {
            frontmatter[key.trim()] = valueParts
              .join(":")
              .trim()
              .replace(/^["']|["']$/g, "");
          }
        });

        return {
          // The URL is the file name, so titles can contain any characters.
          slug: filename.replace(/\.md$/, ""),
          id: frontmatter.id,
          title: frontmatter.title,
          desc: frontmatter.desc,
          link: frontmatter.link,
          date: frontmatter.date,
          tags: frontmatter.tags,
        };
      } catch (error) {
        console.error(`Error loading ${filename}:`, error);
        return null;
      }
    });

    const loadedBlogs = (await Promise.all(blogPromises)).filter(
      (blog): blog is Blog => blog !== null,
    );

    // Sort blogs by date in descending order
    const sortedBlogs = loadedBlogs.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    return sortedBlogs;
  } catch (error) {
    console.error("Error loading blogs:", error);
    return [];
  }
}

export default async function BlogsPage() {
  const blogs = await getBlogs();

  return (
    <>
      <Layout>
        <h1>Blog</h1>
        <ul className="max-w-[560px]">
          {blogs.map((blog) => (
            <ListItem
              key={blog.id}
              title={blog.title}
              href={blog.link || `/blog/${blog.slug}`}
              date={formatDate(blog.date)}
              tags={blog.tags}
            />
          ))}
        </ul>
      </Layout>
    </>
  );
}
