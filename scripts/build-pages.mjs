import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const stashRoot = path.join(root, ".pages-stash");
const moves = ["src/app/api", "src/app/admin", "src/app/(shop)/order/[id]"];
const swaps = [
  ["src/static-routes/cart-page.tsx", "src/app/(shop)/cart/page.tsx"],
  ["src/static-routes/checkout-page.tsx", "src/app/(shop)/checkout/page.tsx"],
  ["src/static-routes/contact-page.tsx", "src/app/(shop)/contact/page.tsx"],
  ["src/static-routes/product-page.tsx", "src/app/(shop)/product/[slug]/page.tsx"],
  ["src/static-routes/shop-layout.tsx", "src/app/(shop)/layout.tsx"],
  ["src/static-routes/shop-page.tsx", "src/app/(shop)/shop/page.tsx"],
];

function stash() {
  fs.rmSync(stashRoot, { recursive: true, force: true });
  for (const rel of moves) {
    const from = path.join(root, rel);
    if (!fs.existsSync(from)) continue;
    const to = path.join(stashRoot, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
  }
  for (const [fromRel, toRel] of swaps) {
    const from = path.join(root, toRel);
    const to = path.join(stashRoot, toRel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
    fs.copyFileSync(path.join(root, fromRel), from);
  }
  const adminPage = path.join(root, "src/app/admin/page.tsx");
  fs.mkdirSync(path.dirname(adminPage), { recursive: true });
  fs.writeFileSync(
    adminPage,
    `import { AdminUnavailable } from "@/components/static/AdminUnavailable";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function Page() {
  return <AdminUnavailable />;
}
`,
  );
}

function restore() {
  const adminPage = path.join(root, "src/app/admin/page.tsx");
  if (fs.existsSync(adminPage)) fs.rmSync(adminPage);
  const adminDir = path.join(root, "src/app/admin");
  if (fs.existsSync(adminDir) && fs.readdirSync(adminDir).length === 0) fs.rmdirSync(adminDir);
  for (const [, toRel] of [...swaps].reverse()) {
    const from = path.join(stashRoot, toRel);
    const to = path.join(root, toRel);
    if (!fs.existsSync(from)) continue;
    fs.rmSync(to, { force: true });
    fs.renameSync(from, to);
  }
  for (const rel of [...moves].reverse()) {
    const from = path.join(stashRoot, rel);
    const to = path.join(root, rel);
    if (!fs.existsSync(from)) continue;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
  }
  fs.rmSync(stashRoot, { recursive: true, force: true });
}

stash();
const child = spawn("npx", ["next", "build"], {
  stdio: "inherit",
  env: {
    ...process.env,
    GITHUB_PAGES: "true",
    NEXT_PUBLIC_GITHUB_PAGES: "true",
    NEXT_PUBLIC_BASE_PATH: "/bloom-west",
  },
});

function finish(code) {
  restore();
  process.exit(code ?? 1);
}

child.on("exit", finish);
process.on("SIGINT", () => {
  child.kill("SIGINT");
});
process.on("SIGTERM", () => {
  child.kill("SIGTERM");
});
