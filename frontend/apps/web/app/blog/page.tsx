import type { Metadata } from "next";
import Link from "next/link";
import { formatPostDate, getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog | Betterleaf",
  description:
    "Resume tailoring, LaTeX and job-search tips from the Betterleaf team.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  const posts = getAllPosts();
  return (
    <>
      <div className="wrap blog-wrap">
        <h1 className="blog-title">Blog</h1>
        <p className="blog-lede">
          Resume tailoring, LaTeX and job-search tips.
        </p>
        <ul className="post-list">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} className="post-card">
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                <h2>{post.title}</h2>
                <p>{post.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
