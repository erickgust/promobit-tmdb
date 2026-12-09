import logo from "@/assets/icons/tmdb.svg";
import { Link } from "@tanstack/react-router";

export function Header() {
  return (
    <header>
      <Link
        to="/"
        className="flex items-center justify-center bg-indigo-500 py-4 sm:justify-start sm:pl-28"
      >
        <img src={logo} alt="TMDB, página inicial" />
      </Link>
    </header>
  );
}
