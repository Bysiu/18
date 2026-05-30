import { createFileRoute } from "@tanstack/react-router";
import { BirthdayApp } from "@/components/BirthdayApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "18 Urodziny Oli 🎉" },
      { name: "description", content: "Wyjątkowa niespodzianka z okazji 18. urodzin Oli." },
      { property: "og:title", content: "18 Urodziny Oli 🎉" },
      { property: "og:description", content: "Wyjątkowa niespodzianka z okazji 18. urodzin Oli." },
    ],
  }),
  component: Index,
});

function Index() {
  return <BirthdayApp />;
}
