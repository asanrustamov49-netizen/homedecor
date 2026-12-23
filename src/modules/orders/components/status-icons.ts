import {
  CircleCheck,
  CircleX,
  Inbox,
  PackageCheck,
  PackageOpen,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { OrderStatus } from "../status";

export const STATUS_ICONS: Record<OrderStatus, LucideIcon> = {
  pending: Inbox,
  confirmed: CircleCheck,
  processing: PackageOpen,
  shipped: Truck,
  delivered: PackageCheck,
  cancelled: CircleX,
};
