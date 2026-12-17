import TypingTest from "@/features/typing-test/typing-test";

export default function HomePage() {
  return (
    <main className="flex-1 pt-[clamp(1.5rem,6vh,4rem)] pb-16">
      <h1 className="sr-only">Typing test</h1>
      <TypingTest />
    </main>
  );
}
