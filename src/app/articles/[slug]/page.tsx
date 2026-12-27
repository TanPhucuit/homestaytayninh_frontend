import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppTopBar, SiteFooter } from "@/components/customer-ui";
import { getPublishedArticle } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  return (
    <>
      <AppTopBar />
      <main id="main" className="min-h-screen text-ink">
        <article>
          <header className="container-page max-w-4xl pb-10 pt-10 text-center md:pt-14">
            <Link className="btn-ghost animate-fade-up" href="/articles"><ArrowLeft className="size-4" aria-hidden="true" /> Tất cả bài viết</Link>
            <p className="eyebrow animate-fade-up mt-8 justify-center [animation-delay:60ms]">Cẩm nang Tây Ninh</p>
            <h1 className="display animate-fade-up mt-5 text-4xl text-ink [animation-delay:120ms] md:text-6xl">{article.title}</h1>
            <p className="animate-fade-up mx-auto mt-6 max-w-2xl font-heading text-xl italic leading-8 text-muted [animation-delay:180ms]">{article.excerpt}</p>
          </header>
          {article.imageUrl && (
            <div className="container-page max-w-6xl">
              <div className="image-shell animate-fade-up aspect-[16/8] rounded-[32px] shadow-lift [animation-delay:240ms]">
                {/* eslint-disable-next-line @next/next/no-img-element -- CMS image from arbitrary hosts */}
                <img className="absolute inset-0 h-full w-full object-cover" src={article.imageUrl} alt={article.title} />
              </div>
            </div>
          )}
          <div className="container-page max-w-3xl py-14">
            <ArticleBody content={article.content} />
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

type Block = { kind: "heading" | "paragraph"; text: string } | { kind: "list"; items: string[] };

// CMS content is plain text: blank lines split paragraphs, "## " starts a heading, "- " starts a list item.
function parseContent(content: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of content.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((line) => line.startsWith("- "))) {
      blocks.push({ kind: "list", items: lines.map((line) => line.slice(2)) });
    } else if (lines.length === 1 && lines[0].startsWith("## ")) {
      blocks.push({ kind: "heading", text: lines[0].slice(3) });
    } else {
      blocks.push({ kind: "paragraph", text: lines.join("\n") });
    }
  }
  return blocks;
}

function ArticleBody({ content }: { content: string }) {
  const blocks = parseContent(content);
  const firstParagraph = blocks.findIndex((block) => block.kind === "paragraph");
  return (
    <div className="space-y-6 text-lg leading-9 text-ink-soft">
      {blocks.map((block, index) => {
        if (block.kind === "heading") {
          return <h2 key={index} className="display pt-6 text-2xl text-ink md:text-3xl">{block.text}</h2>;
        }
        if (block.kind === "list") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-6 marker:text-brand">
              {block.items.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          );
        }
        const dropCap = index === firstParagraph
          ? " first-letter:float-left first-letter:mr-3 first-letter:font-heading first-letter:text-7xl first-letter:leading-[0.85] first-letter:text-brand"
          : "";
        return <p key={index} className={`whitespace-pre-line${dropCap}`}>{block.text}</p>;
      })}
    </div>
  );
}
