import { Fragment, type ReactNode } from "react";

/** "Hi {name}" + { name: "Ana" } -> "Hi Ana". Unknown tokens stay as written. */
export function format(str: string, vars?: Record<string, string | number>): string {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all));
}

/**
 * Like format(), but the values can be React nodes (a link, a <strong>), so a
 * translated sentence keeps its inline markup wherever the language puts it:
 * rich("Call {phone} today.", { phone: <a …>…</a> }).
 */
export function rich(str: string, nodes: Record<string, ReactNode>): ReactNode {
  const parts = str.split(/(\{\w+\})/g);
  return parts.map((part, i) => {
    const m = part.match(/^\{(\w+)\}$/);
    if (m && m[1] in nodes) return <Fragment key={i}>{nodes[m[1]]}</Fragment>;
    return part ? <Fragment key={i}>{part}</Fragment> : null;
  });
}
