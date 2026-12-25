import Container from "../layout/Container";

const features = [
  {
    number: "01",
    title: "Put your idea out there",
    description:
      "Create a project post, explain what you're making and tell others what kind of help you need.",
  },
  {
    number: "02",
    title: "Find the right people",
    description:
      "Connect with students who have the skills, interests and time to contribute.",
  },
  {
    number: "03",
    title: "Be clear about roles",
    description:
      "Show which roles are needed and what each person can bring to the project.",
  },
  {
    number: "04",
    title: "Build something together",
    description:
      "Bring people with different strengths together and turn an idea into real work.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-white py-20 sm:py-24">
      <Container>
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#a45b4c]">
            What you can do
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[#242522] sm:text-4xl">
            From first idea to finished project.
          </h2>
          <p className="mt-4 leading-7 text-[#686963]">
            Friendlies makes it easier to find collaborators and organise
            creative projects in one place.
          </p>
        </div>
        <div className="grid border-t border-[#deddd6] sm:grid-cols-2">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="border-b border-[#deddd6] py-8 sm:pr-10 sm:odd:border-r sm:odd:pr-10 sm:even:pl-10"
            >
              <span className="text-sm font-medium text-[#a45b4c]">
                {feature.number}
              </span>
              <h3 className="mt-4 text-xl font-semibold text-[#292a26]">
                {feature.title}
              </h3>
              <p className="mt-3 max-w-md text-sm leading-7 text-[#73746d]">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
