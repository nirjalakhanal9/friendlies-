import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Project posts",
    description: "Share songs, comics or short films with skills you already have.",
  },
  {
    title: "Role matching",
    description: "Find producers, artists, editors and writers looking to join in.",
  },
  {
    title: "Safe accounts",
    description: "Hashed passwords and protected cookies keep student profiles safe.",
  },
  {
    title: "Role views",
    description: "Creators and collaborators see clear progress on every project.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          Everything your team needs
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          One cozy space for creative students, built to work well on a phone first.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              number={index + 1}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
