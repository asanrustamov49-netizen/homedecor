import type { ReactNode } from "react";

type AdminTableProps = { headers: ReactNode[]; children: ReactNode };

export function AdminTable({ headers, children }: AdminTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-2xl text-left text-sm [&_td]:border-b [&_td]:border-border [&_td]:py-3 [&_td]:pr-4 [&_th]:border-b [&_th]:border-foreground/30 [&_th]:py-2 [&_th]:pr-4 [&_th]:font-medium">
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
