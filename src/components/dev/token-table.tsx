"use client";

import { useEffect, useState } from "react";
import styles from "./design-reference.module.css";

type TokenTableProps = {
  tokens: readonly string[];
  kind: "color" | "length" | "font" | "other";
};

// Reads each custom property from the live stylesheet, so the reference can't drift from tokens.css.
export function TokenTable({ tokens, kind }: TokenTableProps) {
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const scope = document.querySelector(".portfolio") ?? document.documentElement;
    const style = getComputedStyle(scope);
    setValues(Object.fromEntries(tokens.map((token) => [token, style.getPropertyValue(token).trim()])));
  }, [tokens]);

  return (
    <div className={styles.tableWrap}>
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Computed value</th>
          <th scope="col">Sample</th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => (
          <tr key={token}>
            <td><code>{token}</code></td>
            <td><code>{values[token] || "unset"}</code></td>
            <td>
              {kind === "color" ? <span className={styles.swatch} style={{ background: `var(${token})` }} /> : null}
              {kind === "length" ? <span className={styles.bar} style={{ width: `var(${token})` }} /> : null}
              {kind === "font" ? <span style={{ fontFamily: `var(${token})` }}>Systems lab 0123</span> : null}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
