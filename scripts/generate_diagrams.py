from pathlib import Path
import matplotlib.pyplot as plt
import matplotlib.patches as patches

OUT_DIR = Path("docs/screenshots/technical")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def draw_box(ax, x, y, w, h, title, subtitle="", facecolor="#EEF2FF", edgecolor="#4338CA", title_color="#0F172A"):
    rect = patches.FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.02,rounding_size=0.12",
        linewidth=1.8,
        edgecolor=edgecolor,
        facecolor=facecolor,
    )
    ax.add_patch(rect)
    if subtitle:
        ax.text(x + w / 2, y + h * 0.66, title, ha="center", va="center", fontsize=10.5, fontweight="bold", family="DejaVu Serif", color=title_color)
        ax.text(x + w / 2, y + h * 0.30, subtitle, ha="center", va="center", fontsize=8.0, family="DejaVu Serif", color="#334155")
    else:
        ax.text(x + w / 2, y + h / 2, title, ha="center", va="center", fontsize=10.5, fontweight="bold", family="DejaVu Serif", color=title_color)


def arrow(ax, x1, y1, x2, y2, label="", color="#334155", lx_off=0, ly_off=0.12):
    ax.annotate(
        "", xy=(x2, y2), xytext=(x1, y1),
        arrowprops=dict(arrowstyle="-|>,head_width=0.35,head_length=0.55", lw=1.6, color=color),
    )
    if label:
        ax.text((x1 + x2) / 2 + lx_off, (y1 + y2) / 2 + ly_off, label, ha="center", va="center", fontsize=7.6, family="DejaVu Serif", color="#1E293B", bbox=dict(boxstyle="round,pad=0.15", fc="white", ec="none", alpha=0.88))


def build_architecture_diagram():
    fig, ax = plt.subplots(figsize=(11.5, 6.2), dpi=220)
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 6.8)
    ax.axis("off")

    ax.text(6.0, 6.42, "CampusMart System Architecture (Next.js 15 App Router + PostgreSQL 16)", ha="center", fontsize=13.5, fontweight="bold", family="DejaVu Serif", color="#0F172A")

    # Zone container for Next.js Server
    server_zone = patches.FancyBboxPatch(
        (3.25, 0.75), 5.35, 5.1,
        boxstyle="round,pad=0.05,rounding_size=0.16",
        linewidth=1.5, linestyle="--", edgecolor="#64748B", facecolor="#F8FAFC",
    )
    ax.add_patch(server_zone)
    ax.text(5.92, 5.62, "Next.js 15 Server Runtime (Node.js + Edge)", ha="center", fontsize=9.8, fontweight="bold", family="DejaVu Serif", color="#334155")

    # Client layer
    draw_box(ax, 0.35, 3.6, 2.25, 1.55, "Web Browser\n(Client UI)", "React 19 Hydration\nTailwind CSS v4\nMinimal 'use client'", "#EFF6FF", "#2563EB")
    draw_box(ax, 0.35, 1.35, 2.25, 1.35, "CSR Widgets", "LiveStockBadge (poll 12s)\nHeaderAuthControls\nSearchBar (debounced)", "#F0FDFA", "#0D9488")

    # Inside Next.js runtime
    draw_box(ax, 3.55, 4.15, 2.15, 1.1, "Edge Middleware", "src/middleware.ts\nAuth Redirect (Layer 1)\nRole Pre-check", "#FEF3C7", "#D97706")
    draw_box(ax, 6.1, 4.15, 2.2, 1.1, "ISR & SSG Cache", "unstable_cache (60s)\nSSG /help, ISR /, /vendors\nTag-based Invalidation", "#EEF2FF", "#4F46E5")

    draw_box(ax, 3.55, 2.55, 2.15, 1.15, "Server Components\n& Streaming", "(marketing), (shop)\n/account, /vendor, /admin\n<Suspense> Reviews", "#EEF2FF", "#4338CA")
    draw_box(ax, 6.1, 2.55, 2.2, 1.15, "Server Actions\n& Zod Validation", "reserveProductAction\nCRUD / Publish Now\nAuth + Ownership (Layer 2)", "#EDE9FE", "#6D28D9")

    draw_box(ax, 3.55, 1.0, 4.75, 1.1, "Route Handlers (src/app/api/*)", "GET /api/products | GET /api/products/[id]/stock (no-store)\nPOST /api/revalidate (secret) | GET /api/health | POST /api/upload", "#E0F2FE", "#0284C7")

    # External / Data layer
    draw_box(ax, 9.25, 3.65, 2.4, 1.65, "PostgreSQL 16\n(Docker Compose)", "Prisma ORM Pool (limit=10)\nAtomic Stock UPDATE\nComposite Indexes\npg_stat_statements", "#ECFDF5", "#059669")
    draw_box(ax, 9.25, 1.35, 2.4, 1.35, "Upload Storage", "storage/uploads/\nMIME + Magic-Byte Check\nUUID Filenames (<= 2 MB)", "#FFF1F2", "#E11D48")

    # Arrows
    arrow(ax, 2.6, 4.65, 3.55, 4.65, "HTTPS", ly_off=0.18)
    arrow(ax, 4.62, 4.15, 4.62, 3.70, "", color="#D97706")
    arrow(ax, 5.7, 3.12, 6.1, 3.12, "")
    arrow(ax, 7.2, 3.70, 7.2, 4.15, "revalidateTag", color="#4F46E5", lx_off=0.62, ly_off=0.0)
    arrow(ax, 5.7, 4.7, 6.1, 4.7, "")
    arrow(ax, 2.6, 2.0, 3.55, 1.55, "no-store\nJSON", color="#0D9488", ly_off=0.22)
    arrow(ax, 8.3, 3.25, 9.25, 4.2, "SQL / Tx", color="#059669", ly_off=0.22)
    arrow(ax, 8.3, 1.75, 9.25, 3.85, "Ping / Stock", color="#0284C7", lx_off=-0.1, ly_off=0.25)
    arrow(ax, 8.3, 1.4, 9.25, 1.9, "Read/Write", color="#E11D48", ly_off=-0.2)

    plt.tight_layout(pad=0.35)
    out = OUT_DIR / "architecture-diagram.png"
    fig.savefig(out, dpi=220, facecolor="white", bbox_inches="tight")
    plt.close(fig)
    print(f"Generated {out}")


def draw_entity(ax, x, y, w, name, fields, color="#1E3A8A"):
    header_h = 0.42
    row_h = 0.25
    total_h = header_h + len(fields) * row_h + 0.08
    # Outer box
    outer = patches.Rectangle((x, y - total_h), w, total_h, linewidth=1.4, edgecolor=color, facecolor="white")
    ax.add_patch(outer)
    # Header
    hdr = patches.Rectangle((x, y - header_h), w, header_h, linewidth=1.0, edgecolor=color, facecolor=color)
    ax.add_patch(hdr)
    ax.text(x + w / 2, y - header_h / 2, name, ha="center", va="center", fontsize=9.5, fontweight="bold", family="DejaVu Serif", color="white")
    # Fields
    cy = y - header_h - 0.14
    for f in fields:
        ax.text(x + 0.12, cy, f, ha="left", va="center", fontsize=7.6, family="DejaVu Sans Mono", color="#1E293B")
        cy -= row_h
    return (x, y, w, total_h)


def build_er_diagram():
    fig, ax = plt.subplots(figsize=(12.0, 7.6), dpi=220)
    ax.set_xlim(0, 12.2)
    ax.set_ylim(0, 8.0)
    ax.axis("off")

    ax.text(6.1, 7.62, "CampusMart Relational Database Schema — Entity Relationship Diagram", ha="center", fontsize=13.5, fontweight="bold", family="DejaVu Serif", color="#0F172A")

    # Top row
    draw_entity(ax, 0.3, 7.1, 2.7, "users", [
        "PK  id (text)",
        "UK  email (text)",
        "    password_hash (text)",
        "    name (text)",
        "    role (Role enum)",
        "    created_at, updated_at",
    ], "#1E3A8A")

    draw_entity(ax, 4.6, 7.1, 2.8, "vendors", [
        "PK  id (text)",
        "FK  owner_id (UK)",
        "UK  slug (text)",
        "    name (text)",
        "    description (text)",
        "    status (VendorStatus)",
    ], "#0F766E")

    draw_entity(ax, 9.0, 7.1, 2.9, "categories", [
        "PK  id (text)",
        "FK  parent_id (self, null)",
        "    slug (text)",
        "UK  path (text)",
        "    name (text)",
        "    description (text)",
    ], "#4338CA")

    # Middle row
    draw_entity(ax, 0.3, 4.3, 2.7, "orders", [
        "PK  id (text)",
        "FK  buyer_id -> users.id",
        "    status (OrderStatus)",
        "    total_cents (int)",
        "    notes (text, null)",
        "    created_at, updated_at",
    ], "#7C2D12")

    draw_entity(ax, 4.5, 4.45, 3.05, "products", [
        "PK  id (text)",
        "FK  vendor_id -> vendors.id",
        "FK  category_id -> categories.id",
        "    title, description",
        "    price_cents (int >= 0)",
        "    stock (int >= 0)",
        "    status (ProductStatus)",
        "    is_featured (bool)",
    ], "#4F46E5")

    draw_entity(ax, 9.0, 4.3, 2.9, "product_images", [
        "PK  id (text)",
        "FK  product_id -> products.id",
        "    url (text)",
        "    alt (text)",
        "UK  position (int 0..4)",
        "    created_at",
    ], "#0369A1")

    # Bottom row
    draw_entity(ax, 0.3, 1.85, 2.8, "order_items", [
        "PK  id (text)",
        "FK  order_id -> orders.id",
        "FK  product_id -> products.id",
        "    quantity (int > 0)",
        "    unit_price_cents (int)",
    ], "#B45309")

    draw_entity(ax, 4.55, 1.85, 3.0, "reviews", [
        "PK  id (text)",
        "FK  product_id -> products.id",
        "FK  user_id -> users.id",
        "    rating (int 1..5)",
        "    body (text)",
        "UK  (product_id, user_id)",
    ], "#6D28D9")

    draw_entity(ax, 9.0, 1.85, 2.9, "wishlist_items", [
        "PK,FK user_id -> users.id",
        "PK,FK product_id -> products.id",
        "      created_at",
    ], "#BE123C")

    # Relationship lines + cardinality labels
    line_kw = dict(color="#475569", lw=1.4)
    # users 1--1 vendors
    ax.plot([3.0, 4.6], [6.2, 6.2], **line_kw)
    ax.text(3.8, 6.38, "1 : 0..1 (owns)", ha="center", fontsize=7.5, family="DejaVu Serif")

    # vendors 1--N products
    ax.plot([6.0, 6.0], [5.1, 4.45], **line_kw)
    ax.text(6.48, 4.78, "1 : N", ha="center", fontsize=7.5, family="DejaVu Serif")

    # categories 1--N products
    ax.plot([9.0, 7.55], [6.0, 4.15], **line_kw)
    ax.text(8.55, 5.15, "1 : N", ha="center", fontsize=7.5, family="DejaVu Serif")

    # categories self relation
    ax.annotate("", xy=(11.9, 6.45), xytext=(11.55, 7.1), arrowprops=dict(arrowstyle="-|>", color="#4338CA", lw=1.2, connectionstyle="arc3,rad=-0.6"))
    ax.text(11.4, 7.30, "self (parent)", ha="center", fontsize=6.8, family="DejaVu Serif", color="#4338CA")

    # products 1--N product_images
    ax.plot([7.55, 9.0], [3.5, 3.5], **line_kw)
    ax.text(8.27, 3.68, "1 : 0..5", ha="center", fontsize=7.5, family="DejaVu Serif")

    # users 1--N orders
    ax.plot([1.65, 1.65], [5.1, 4.3], **line_kw)
    ax.text(2.05, 4.7, "1 : N", ha="center", fontsize=7.5, family="DejaVu Serif")

    # orders 1--N order_items
    ax.plot([1.65, 1.65], [2.3, 1.85], **line_kw)
    ax.text(2.05, 2.08, "1 : N", ha="center", fontsize=7.5, family="DejaVu Serif")

    # products 1--N order_items
    ax.plot([4.5, 3.1], [2.7, 1.4], **line_kw)
    ax.text(3.92, 1.92, "1 : N", ha="center", fontsize=7.5, family="DejaVu Serif")

    # products 1--N reviews
    ax.plot([6.05, 6.05], [1.95, 1.85], **line_kw)
    ax.text(6.48, 1.95, "1 : N", ha="center", fontsize=7.5, family="DejaVu Serif")

    # products 1--N wishlist_items
    ax.plot([7.55, 9.0], [2.65, 1.4], **line_kw)
    ax.text(8.42, 2.15, "1 : N", ha="center", fontsize=7.5, family="DejaVu Serif")

    plt.tight_layout(pad=0.35)
    out = OUT_DIR / "er-diagram.png"
    fig.savefig(out, dpi=220, facecolor="white", bbox_inches="tight")
    plt.close(fig)
    print(f"Generated {out}")


if __name__ == "__main__":
    build_architecture_diagram()
    build_er_diagram()
