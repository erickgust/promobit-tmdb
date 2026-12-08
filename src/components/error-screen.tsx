import { Link } from "@tanstack/react-router";

export function ErrorScreen() {
  return (
    <div className="flex h-[calc(100vh-51px)] flex-col items-center justify-center">
      <h1 className="font-bold">Ocorreu um erro!</h1>
      <Link to="/" className="text-blue-500 hover:underline">
        Voltar para a página inicial
      </Link>
    </div>
  );
}
