import { useId } from "react";
import CloseIcon from "@/assets/icons/close-icon.svg?react";

type GenreItemProps = {
  genreName: string;
  isSelected: boolean;
  onSelectedGenre: () => void;
};

export function GenreItem({ genreName, isSelected, onSelectedGenre }: GenreItemProps) {
  const id = useId();

  return (
    <li>
      <input
        type="checkbox"
        id={id}
        className="peer sr-only"
        checked={isSelected}
        onChange={onSelectedGenre}
      />
      <label
        htmlFor={id}
        className="inline-flex cursor-pointer items-center justify-center rounded-sm bg-white px-4 py-2 text-neutral-700 peer-checked:bg-yellow-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white"
      >
        {genreName}
        {isSelected && <CloseIcon className="ml-2 inline-block h-5 w-5" aria-hidden="true" />}
      </label>
    </li>
  );
}
