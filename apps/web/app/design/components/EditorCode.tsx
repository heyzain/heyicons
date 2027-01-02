/**
 * Lightweight, zero-dependency syntax tokenizer returning pure JSX spans.
 * Uses a restrained warm editorial palette (vermilion, stone, sage, ivory).
 */
function HighlightedLine({ line }: { line: string }) {
  const tokens = line.split(
    /("[^"]*"|\x27[^\x27]*\x27|\b(?:import|from|export|function|return|const|type)\b|\b(?:size|className|aria-pressed|href|props|saved)\b|\b\d+\b)/g
  );

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (tok.startsWith('"') || tok.startsWith("'")) {
          return (
            <span key={i} className="text-[#9FD6B2]">
              {tok}
            </span>
          );
        }
        if (
          /^(import|from|export|function|return|const|type)$/.test(tok)
        ) {
          return (
            <span key={i} className="text-[#F27658]">
              {tok}
            </span>
          );
        }
        if (
          /^(size|className|aria-pressed|href|props|saved)$/.test(tok)
        ) {
          return (
            <span key={i} className="text-[#D8C5A0]">
              {tok}
            </span>
          );
        }
        if (/^\d+$/.test(tok)) {
          return (
            <span key={i} className="text-[#E9A97C]">
              {tok}
            </span>
          );
        }
        return (
          <span key={i} className="text-editor-ink">
            {tok}
          </span>
        );
      })}
    </>
  );
}

export function EditorCode({ code }: { code: string }) {
  return (
    <pre
      className="font-mono text-xs leading-[1.82] sm:text-sm"
    >
      <code>
        {code.split('\n').map((line, idx) => (
          <span key={idx} className="flex gap-5">
            <span aria-hidden="true" className="w-5 shrink-0 select-none text-right text-editor-meta tabular-nums">
              {idx + 1}
            </span>
            <span className="whitespace-pre">
              {line ? <HighlightedLine line={line} /> : ' '}
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
}
