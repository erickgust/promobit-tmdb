import { ReactComponent as CloseIcon } from "@/assets/icons/close-icon.svg";

type GenreItemProps = {
  genreName: string;
  isSelected: boolean;
  onSelectedGenre: () => void;
};

export function GenreItem({ genreName, isSelected, onSelectedGenre }: GenreItemProps) {
  return (
    <li>
      <input
        type="checkbox"
        id={genreName}
        className="peer hidden"
        checked={isSelected}
        onChange={onSelectedGenre}
      />
      <label
        htmlFor={genreName}
        className="inline-flex cursor-pointer items-center justify-center rounded-sm bg-white px-4 py-2 text-neutral-700 peer-checked:bg-yellow-600 peer-checked:text-white"
      >
        {genreName}
        {isSelected && (
          <CloseIcon className="ml-2 inline-block h-5 w-5" aria-label="Remove genre" />
        )}
      </label>
    </li>
  );
}
