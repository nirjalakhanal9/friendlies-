import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-[#deddd6] bg-[#f8f7f4] py-8">
      <Container className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold text-[#343630]">Friendlies</p>
        <p className="text-sm text-[#777870]">A little help can make a big difference.</p>
        <p className="text-xs text-[#92938c]">© {year} Friendlies</p>
      </Container>
    </footer>
  );
}
