import { Link } from "@tanstack/react-router";

type ErrorScreenProps = {
  onRetry?: () => void;
};

export function ErrorScreen({ onRetry }: ErrorScreenProps) {
  return (
    <div className="flex h-[calc(100vh-51px)] flex-col items-center justify-center gap-2">
      <h1 className="font-bold">Ocorreu um erro!</h1>
      {onRetry && (
        <button type="button" className="text-blue-500 hover:underline" onClick={onRetry}>
          Tentar novamente
        </button>
      )}
      <Link to="/" className="text-blue-500 hover:underline">
        Voltar para a página inicial
      </Link>
    </div>
  );
}
