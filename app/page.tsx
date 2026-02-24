import Link from "next/link";
export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-gray-900">
          Your AI Isn’t the Problem. Your Prompt Is.
        </h1>

        <p className="mt-6 text-lg text-gray-600">
          Prompt Architect turns unclear ideas into structured AI instructions
          so you can get answers you actually understand and trust.
        </p>

<Link
  href="/build"
  className="mt-8 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
>
  Build Your Prompt
</Link>
      </div>
    </main>
  );
}