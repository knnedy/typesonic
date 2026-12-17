import TypingTest from "@/features/typing-test/typing-test";

export default function HomePage() {
  return (
    <main className="container mx-auto max-w-7xl px-4 py-12 md:px-12">
      <h1 className="sr-only">Typing test</h1>
      <TypingTest />
    </main>
  );
}
