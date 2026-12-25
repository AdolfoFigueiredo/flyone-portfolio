import type { ReactNode } from "react";

/** Renderização segura de texto simples com parágrafos, títulos (##) e listas (-). */
export default function NewsBody({ body }: { body: string }) {
  const blocks = body.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  const nodes: ReactNode[] = [];

  blocks.forEach((block, index) => {
    if (block.startsWith("## ")) {
      nodes.push(<h2 key={index}>{block.slice(3)}</h2>);
      return;
    }
    if (block.startsWith("### ")) {
      nodes.push(<h3 key={index}>{block.slice(4)}</h3>);
      return;
    }
    if (block.startsWith("- ")) {
      const items = block
        .split("\n")
        .map((line) => line.replace(/^- /, "").trim())
        .filter(Boolean);
      nodes.push(
        <ul key={index}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{item}</li>
          ))}
        </ul>,
      );
      return;
    }
    nodes.push(
      <p key={index}>
        {block.split("\n").map((line, lineIndex) => (
          <span key={lineIndex}>
            {lineIndex > 0 && <br />}
            {line}
          </span>
        ))}
      </p>,
    );
  });

  return <div className="news-body">{nodes}</div>;
}
