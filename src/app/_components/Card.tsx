import type { ReactNode } from "react";

export function Card(props: { title: string; children: ReactNode }) {
  return (
    <div className="ui-card p-5 motion-safe:transition motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 hover:border-accent/35">
      <div className="text-sm font-semibold text-foreground">
        {props.title}
      </div>
      <div className="mt-3 text-sm text-muted">{props.children}</div>
    </div>
  );
}
