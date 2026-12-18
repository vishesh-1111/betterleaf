import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { UploadButton } from "@/components/landing/upload";
import {
  formatPostDate,
  getAllPosts,
  getPostBySlug,
  readingMinutes,
} from "@/lib/blog";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Only slugs returned by generateStaticParams exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: `${post.title} | ${SITE_NAME}`,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { "@type": "Organization", name: post.author },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
  };

  const minutes = readingMinutes(post.content);
  const more = getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);
  const cta = (
    <aside className="post-cta">
      <h2>Tailor your resume to any job in minutes</h2>
      <p>
        Upload your resume once, paste a job description, and Betterleaf selects
        and orders what you already have. It never invents.
      </p>
      <UploadButton>Upload your resume</UploadButton>
    </aside>
  );
  const keepReading = more.length > 0 && (
    <nav className="keep-reading" aria-label="More posts">
      <h2>Keep reading</h2>
      <ul>
        {more.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`}>
              <span>{p.title}</span>
              <time dateTime={p.date}>{formatPostDate(p.date)}</time>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <article className="post-article">
        <Link href="/blog" className="post-back">
          ← All posts
        </Link>
        <header>
          <h1 className="post-title">{post.title}</h1>
          <p className="post-dek">{post.description}</p>
          <div className="post-meta">
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            <span>{post.author}</span>
            <span>{minutes} min read</span>
            {post.tags.length > 0 && (
              <ul className="post-tags" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
          </div>
        </header>
        <div className="post-body">
          <div className="prose">
            <MDXRemote
              source={post.content}
              components={{ UploadButton }}
            />
          </div>
        </div>
        <div className="post-after">
          {cta}
          {keepReading}
        </div>
      </article>
    </>
  );
}
