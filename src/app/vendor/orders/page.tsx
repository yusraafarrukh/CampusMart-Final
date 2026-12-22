import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { getVendorOrders } from "@/lib/queries/private";
import { formatDateTime, formatPriceCents, getOrderStatusLabel } from "@/lib/format";
import { Badge, getOrderStatusBadgeVariant } from "@/components/ui/badge";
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
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        No vendor storefront found.
      </div>
    );
  }

  const orders = await getVendorOrders(vendor.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Incoming Orders ({orders.length})
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Confirm pickup windows, mark orders completed, or cancel to automatically restore stock.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          No reservations have arrived yet.
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[720px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="px-4 py-3.5 font-semibold">Buyer</th>
                <th className="px-4 py-3.5 font-semibold">Items</th>
                <th className="px-4 py-3.5 font-semibold">Total</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-mono text-xs text-slate-700">#{order.id.slice(-8)}</p>
                    <p className="text-[11px] text-slate-500">{formatDateTime(order.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{order.buyer.name}</p>
                    <p className="text-xs text-slate-500">{order.buyer.email}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    {order.items.map((item) => (
                      <p key={item.id} className="text-xs text-slate-700">
                        {item.quantity}× {item.product.title}
                      </p>
                    ))}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">
                    {formatPriceCents(order.totalCents)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <OrderStatusSelector
                      orderId={order.id}
                      currentStatus={order.status}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
