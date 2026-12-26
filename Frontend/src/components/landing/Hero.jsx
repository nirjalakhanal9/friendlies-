import Container from "../layout/Container";
import Button from "../ui/Button";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section id="top" className="bg-[#f8f7f4]">
      <Container className="py-20 sm:py-28 lg:py-32">
        <div className="max-w-4xl">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[0.18em] text-[#a45b4c]">
            A place to make things together
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-tight text-[#242522] sm:text-6xl lg:text-7xl">
            Good ideas are better when they're shared.
          </h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-[#686963] sm:text-lg">
            Have a project in mind but need a hand? Find people with the skills
            you need, share what you're working on and build something together.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button as={Link} to="/register" className="sm:min-w-40">
              Find your people
            </Button>
            <a
              href="#features"
              className="text-sm font-semibold text-[#343630] underline decoration-[#c8c7c0] underline-offset-4 transition hover:text-[#a45b4c]"
            >
              Explore Friendlies
            </a>
          </div>
          <div className="mt-16 border-t border-[#deddd6] pt-5">
            <p className="text-sm text-[#777870]">
              Share an idea. Find a collaborator. Make it happen.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
