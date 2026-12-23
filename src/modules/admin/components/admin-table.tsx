import type { ReactNode } from "react";
import styles from "./admin-table.module.scss";

/**
 * On a phone the rows turn into cards: a cell with `data-label` shows its
 * label, a cell without one is the title of the card.
 */
type AdminTableProps = { headers: ReactNode[]; children: ReactNode };

export function AdminTable({ headers, children }: AdminTableProps) {
  return (
    <div className="md:overflow-x-auto">
      <table className={styles.table}>
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
