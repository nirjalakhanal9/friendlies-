import Container from "./Container";
import { Link } from "react-router-dom";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-[#deddd6] bg-[#f8f7f4] py-8">
      <Container className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold text-[#343630]">Friendlies</p>
        <p className="text-sm text-[#777870]">A little help can make a big difference.</p>
        <div className="flex items-center gap-4"><Link to="/admin/login" className="text-xs font-medium text-[#85877f] transition hover:text-[#a45b4c]">Admin portal</Link><p className="text-xs text-[#92938c]">© {year} Friendlies</p></div>
      </Container>
    </footer>
  );
}
