import type { Metadata } from "next";
import { Package } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getVendorOrders } from "@/lib/queries/private";
import { formatDateTime, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  tableHeadClass,
  tableHeaderCellClass,
  tableRowClass,
  tableCellClass,
} from "@/components/ui/table";
import { OrderStatusSelector } from "../_components/order-status-selector";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Incoming Orders",
};

export default async function VendorOrdersPage() {
  const user = await requireRole(["VENDOR", "ADMIN"], "/vendor/orders");
  const vendor = user.vendor;

  if (!vendor) {
    return (
      <Alert variant="warning" title="No storefront linked">
        No vendor storefront found.
      </Alert>
    );
  }

  const orders = await getVendorOrders(vendor.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Incoming Orders ({orders.length})
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Confirm pickup windows, mark orders completed, or cancel to automatically restore stock.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title="No reservations yet"
          description="When students reserve your listings, their orders appear here for confirmation and pickup tracking."
          actionLabel="Manage listings"
          actionHref="/vendor/products"
        />
      ) : (
        <Table
          caption="Incoming student orders with buyer details, totals, status, and status updates"
          minWidth="52rem"
        >
          <thead className={tableHeadClass}>
            <tr>
              <th className={tableHeaderCellClass}>Order</th>
              <th className={tableHeaderCellClass}>Buyer</th>
              <th className={tableHeaderCellClass}>Items</th>
              <th className={tableHeaderCellClass}>Total</th>
              <th className={tableHeaderCellClass}>Status</th>
              <th className={tableHeaderCellClass}>Update</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className={tableRowClass}>
                <td className={tableCellClass}>
                  <p className="font-mono text-xs text-ink-muted">#{order.id.slice(-8)}</p>
                  <p className="text-[11px] text-ink-subtle">
                    {formatDateTime(order.createdAt)}
                  </p>
                </td>
                <td className={tableCellClass}>
                  <p className="font-semibold text-ink">{order.buyer.name}</p>
                  <p className="text-xs text-ink-subtle">{order.buyer.email}</p>
                </td>
                <td className={tableCellClass}>
                  {order.items.map((item) => (
                    <p key={item.id} className="text-xs text-ink-muted">
                      {item.quantity}× {item.product.title}
                    </p>
                  ))}
                </td>
                <td className={`${tableCellClass} font-bold text-ink`}>
                  {formatPriceCents(order.totalCents)}
                </td>
                <td className={tableCellClass}>
                  <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                    {getOrderStatusLabel(order.status)}
                  </Badge>
                </td>
                <td className={tableCellClass}>
                  <OrderStatusSelector orderId={order.id} currentStatus={order.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
