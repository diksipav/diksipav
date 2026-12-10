import { readFile } from 'fs/promises';
import { join } from 'path';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import vscDarkPlus from '@/lib/vsc-dark-plus';
import '@/lib/prism-gas'; // AT&T x86-64 assembly highlighting for ```asm blocks
import Layout from '@/components/Layout';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import Sidebar from '@/components/Sidebar';
import rehypeSlug from 'rehype-slug';
import { collectHeadings, Heading } from '@/lib/utils';
import { remark } from 'remark';
import { readdirSync } from 'fs';
import type { Metadata } from 'next';

interface BlogFrontmatter {
  id: string;
  title: string;
  desc: string;
  date: string;
  seoDesc?: string;
  seoTags?: string;
}

export async function generateStaticParams() {
  const blogsPath = join(process.cwd(), 'public/content/blogs');
  const files = readdirSync(blogsPath);
  const mdFiles = files.filter((file) => file.endsWith('.md'));

  return mdFiles.map((file) => ({
    title: file.replace('.md', ''),
  }));
}

async function getBlogPost(title: string) {
  try {
    const filePath = join(process.cwd(), 'public/content/blogs', `${title}.md`);
    const rawContent = await readFile(filePath, 'utf-8');

    // Extract frontmatter and content using regex
    const fmMatch = rawContent.match(/^---\n([\s\S]*?)\n---/);
    let content = rawContent;
    const extractedFrontmatter: Record<string, string> = {};
    if (fmMatch) {
      const frontmatterContent = fmMatch[1];
      frontmatterContent.split('\n').forEach((line) => {
        const [key, ...valueParts] = line.split(':');
        if (key && valueParts.length) {
          extractedFrontmatter[key.trim()] = valueParts
            .join(':')
            .trim()
            .replace(/^["']|["']$/g, '');
        }
      });
      content = rawContent.replace(fmMatch[0], '').trim();
    }

    return {
      frontmatter: {
        id: extractedFrontmatter.id,
        title: extractedFrontmatter.title,
        desc: extractedFrontmatter.desc,
        date: extractedFrontmatter.date,
        seoDesc: extractedFrontmatter.seoDesc,
        seoTags: extractedFrontmatter.seoTags,
      } as BlogFrontmatter,
      content,
    };
  } catch (error) {
    console.error('Error loading blog post:', error);
    return null;
  }
}

// Builds the <title> and <meta> tags in each post's HTML <head>, so search
// engines and link previews (LinkedIn, X, Slack) show this post, not the
// generic blog metadata from app/blog/layout.tsx.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ title: string }>;
}): Promise<Metadata> {
  const { title: rawTitle } = await params;
  const slug = decodeURIComponent(rawTitle);
  const blogData = await getBlogPost(slug);
  if (!blogData) return {};

  const { title, desc, date, seoDesc, seoTags } = blogData.frontmatter;
  // seoDesc is the short (~155 chars) search snippet; fall back to desc.
  const description = seoDesc || desc || undefined;
  const keywords = seoTags
    ?.split(',')
    .map((tag) => tag.trim().replace(/\.$/, ''))
    .filter(Boolean);
  const url = `https://www.diksipav.com/blog/${slug}/`;

  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      publishedTime: date,
      authors: ['Dijana Pavlovic'],
      images: ['https://www.diksipav.com/profile.png'],
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ title: string }>;
}) {
  const { title: rawTitle } = await params;
  const title = decodeURIComponent(rawTitle);
  const blogData = await getBlogPost(title);

  if (!blogData) {
    return <div>Blog post not found</div>;
  }

  const { frontmatter, content } = blogData;

  // Extract headings for sidebar
  const headings: Heading[] = [];
  await remark().use(remarkGfm).use(collectHeadings(headings)).process(content);

  return (
    <Layout>
      <Sidebar headings={headings} />
      <div>
        {/* Main content area */}
        {frontmatter && (
          <article className="pb-10 prose prose-invert dark:prose-dark lg:prose-xl">
            <h1 className="text-4xl font-bold pb-1">
              {/* Keep hyphenated words like "Part-1" on one line. */}
              {frontmatter.title.split(/(\S*-\S*)/).map((part, i) =>
                part.includes('-') ? (
                  <span key={i} className="whitespace-nowrap">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
            </h1>
            <p className="text-sm mb-6">
              {new Date(frontmatter.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <ReactMarkdown
              children={content}
              rehypePlugins={[rehypeRaw, rehypeSlug]}
              remarkPlugins={[remarkGfm]}
              components={{
                // Let wide tables scroll sideways on small screens.
                table({ node, ...props }) {
                  return (
                    <div className="table-wrapper">
                      <table {...props} />
                    </div>
                  );
                },
                code({ node, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return match ? (
                    <SyntaxHighlighter
                      style={vscDarkPlus}
                      language={match[1]}
                      PreTag="div"
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            />
          </article>
        )}
      </div>
    </Layout>
  );
}
