export function Spinner() {
  return (
    <div
      className="inline-block h-16 w-16 animate-spin rounded-full border-[6px] border-solid border-current border-r-transparent align-[-0.125em] text-gray-400 motion-reduce:animate-[spin_1.5s_linear_infinite]"
      role="status"
    >
      <span className="absolute! -m-px! h-px! w-px! overflow-hidden! border-0! p-0! whitespace-nowrap! [clip:rect(0,0,0,0)]!">
        Carregando...
      </span>
    </div>
  );
}
