import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { readdirSync } from "node:fs";

// every gif dropped into public/gifs/found/ joins the gifs window's rotation.
// listed here, at build, because a deployed function cannot read public/.
// welcome.gif is the home page's banner and stays out of the rotation.
const foundGifs = readdirSync("public/gifs/found")
  .filter((name) => name.endsWith(".gif") && name !== "welcome.gif")
  .sort();

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // stamped at build: the home page's "last updated" line, and the gif pool
  env: { BUILD_DATE: new Date().toISOString(), FOUND_GIFS: foundGifs.join(",") },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
