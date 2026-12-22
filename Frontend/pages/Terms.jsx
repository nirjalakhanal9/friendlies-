import Container from "../components/layout/Container";
import Card from "../components/ui/Card";

const sections = [
  {
    title: "1. Using Friendlies",
    body: "Friendlies is a collaboration board for creative students working on songs, comics, short films, and related projects. Please provide accurate profile information and keep your account credentials safe.",
  },
  {
    title: "2. Creative Work & Credit",
    body: "Creators retain ownership of their original ideas and submissions, and collaborators should agree clearly on roles, credit, and usage before sharing or publishing unfinished work.",
  },
  {
    title: "3. Respectful Collaboration",
    body: "Treat fellow students, artists, writers, producers, and editors with respect. Harassment, spam, plagiarism, or sharing unlawful or harmful content is not allowed.",
  },
  {
    title: "4. Accounts & Platform Changes",
    body: "We may update features or these terms as Friendlies grows, and accounts that violate community guidelines may be suspended or removed.",
  },
];

export default function Terms() {
  return (
    <section className="bg-linear-to-b from-brand-50 to-white py-12 sm:py-16">
      <Container className="max-w-3xl space-y-6">
        <div className="text-center">
          <p className="inline-block rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-700">
            Community Guidelines
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Simple rules so student creators and collaborators can build together safely.
          </p>
        </div>

        <div className="space-y-4">
          {sections.map((section) => (
            <Card key={section.title}>
              <h2 className="text-lg font-bold text-slate-900">{section.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {section.body}
              </p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
