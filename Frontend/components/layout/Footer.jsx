import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-rose-100 bg-brand-50/50 py-8">
      <Container className="flex flex-col items-center gap-2 text-center text-sm text-slate-600 sm:flex-row sm:justify-between sm:text-left">
        <p>Friendlies, a Creative Student Collaboration Platform</p>
        <p>&copy; {year} All rights reserved</p>
      </Container>
    </footer>
  );
}
