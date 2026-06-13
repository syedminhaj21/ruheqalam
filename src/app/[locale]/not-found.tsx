import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold">404</h1>
      <p className="mt-2 text-muted">This page could not be found.</p>
      <Link href="/en" className="mt-4 inline-block text-accent hover:underline">
        Back to gallery
      </Link>
    </div>
  );
}
