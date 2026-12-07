import type { Metadata } from "next";
import { EssayLayout } from "../../components/essay-layout";
import Content from "./content.mdx";

export const metadata: Metadata = {
  title: "the ladder builds the belief — russell jiang",
  description: "On self-efficacy, starting problems, and two kinds of ladders.",
};

export default function Page() {
  return (
    <EssayLayout
      title="the ladder builds the belief"
      subtitle="on self-efficacy, starting problems, and two kinds of ladders"
      date="2026-08-24"
      crumb="writing/the-ladder-builds-the-belief"
    >
      <Content />
    </EssayLayout>
  );
}
