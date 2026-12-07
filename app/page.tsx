import Intro from "@/components/Intro";
import Layout from "@/components/Layout";

export default async function HomePage() {
  return (
    <Layout className="relative z-10">
      <Intro />
    </Layout>
  );
}
