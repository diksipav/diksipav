import Layout from "@/components/Layout";
import ListItem from "@/components/ListItem";

const projects = [
  {
    title: "E-commerce webhooks delivery service",
    date: "January 2026",
    tags: "#golang",
    href: "https://github.com/diksipav/e-commerce-webooks",
  },
  {
    title: "VM-hours allocation service",
    date: "November 2025",
    tags: "#rust",
    href: "https://github.com/diksipav/concurrent-http-service",
  },
  {
    title: "A single-process, in-memory, Redis-like streams",
    date: "September 2025",
    tags: "#rust",
    href: "https://github.com/diksipav/redis-streams",
  },
];

export default async function ProjectsPage() {
  return (
    <Layout>
      <h1>Projects</h1>
      <ul className="max-w-[560px]">
        {projects.map((project) => (
          <ListItem key={project.href} {...project} />
        ))}
      </ul>
    </Layout>
  );
}
