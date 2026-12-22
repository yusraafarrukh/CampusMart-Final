import os
import textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path("docs/screenshots/technical")
OUT_DIR.mkdir(parents=True, exist_ok=True)
LOGS_DIR = Path("docs/evidence-logs")


def get_mono_font(size=18):
    candidates = [
        r"C:\Windows\Fonts\consola.ttf",
        r"C:\Windows\Fonts\cour.ttf",
        r"C:\Windows\Fonts\lucon.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def render_terminal_png(title: str, command: str, body: str, out_name: str, max_lines: int = 58):
    font_body = get_mono_font(16)
    font_title = get_mono_font(15)

    raw_lines = []
    for line in body.splitlines():
        expanded = line.replace("\t", "  ")
        if len(expanded) > 106:
            raw_lines.extend(textwrap.wrap(expanded, width=106) or [""])
        else:
            raw_lines.append(expanded)

    if len(raw_lines) > max_lines:
        raw_lines = raw_lines[: max_lines - 1] + ["... (output truncated for readability; full log archived)"]

    line_h = 22
    pad_x = 28
    header_h = 46
    cmd_h = 34
    content_h = max(140, len(raw_lines) * line_h + 24)
    width = 1180
    height = header_h + cmd_h + content_h + 18

    img = Image.new("RGB", (width, height), "#0F172A")
    draw = ImageDraw.Draw(img)

    # Top window bar
    draw.rectangle([0, 0, width, header_h], fill="#1E293B")
    draw.ellipse([18, 16, 30, 28], fill="#EF4444")
    draw.ellipse([38, 16, 50, 28], fill="#F59E0B")
    draw.ellipse([58, 16, 70, 28], fill="#10B981")
    draw.text((88, 14), title, font=font_title, fill="#E2E8F0")

    # Command line prompt
    draw.rectangle([0, header_h, width, header_h + cmd_h], fill="#111827")
    draw.text((pad_x, header_h + 8), f"PS CampusMart_> {command}", font=font_body, fill="#38BDF8")

    # Body text
    y = header_h + cmd_h + 14
    for line in raw_lines:
        color = "#E2E8F0"
        if any(k in line for k in ("PASS", "passed", "✓", "✔", "Connected", "healthy", "up to date")):
            color = "#34D399"
        elif any(k in line for k in ("FAIL", "error TS", "Error:", "OUT_OF_STOCK")):
            color = "#FCA5A5"
        elif any(k in line for k in ("---", "===", "Route (app)", "Query ", "Deep Pagination")):
            color = "#93C5FD"
        elif "warn" in line.lower():
            color = "#FCD34D"
        draw.text((pad_x, y), line, font=font_body, fill=color)
        y += line_h

    # Subtle outer border
    draw.rectangle([0, 0, width - 1, height - 1], outline="#334155", width=2)
    out_path = OUT_DIR / out_name
    img.save(out_path)
    print(f"Rendered {out_path}")


def read_log(name: str) -> str:
    p = LOGS_DIR / name
    if p.exists():
        return p.read_text(encoding="utf-8", errors="replace").strip()
    return "(log file not found)"


def main():
    schema_text = Path("prisma/schema.prisma").read_text(encoding="utf-8", errors="replace")
    # Compact excerpt showing datasource + core models
    render_terminal_png(
        "Prisma Schema — prisma/schema.prisma (Models & Indexes)",
        "Get-Content prisma/schema.prisma",
        schema_text,
        "prisma-schema.png",
        max_lines=60,
    )

    mappings = [
        ("Prisma Migration Status", "npx prisma migrate status", "migration.txt", "migration-output.png"),
        ("Database Seed & Row Count Verification", "npm run db:seed", "seed-status.txt", "db-seed-output.png"),
        ("TypeScript Strict Check", "npm run typecheck", "typecheck.txt", "typecheck-output.png"),
        ("ESLint Verification", "npm run lint", "lint.txt", "eslint-output.png"),
        ("Vitest Unit Test Results", "npm test", "vitest.txt", "vitest-results.png"),
        ("Atomic Reservation Concurrency Test (M3.4)", "npm run test:concurrency", "concurrency.txt", "concurrency-test.png"),
        ("Next.js Production Build Output (SSG/ISR/Dynamic)", "npm run build", "build.txt", "production-build.png"),
        ("Playwright E2E Browser Test Results", "npm run test:e2e", "playwright.txt", "playwright-results.png"),
        ("PostgreSQL EXPLAIN ANALYZE & N+1 Benchmark", "npx tsx scripts/benchmark-queries.ts", "benchmark.txt", "benchmark-results.png"),
    ]

    for title, cmd, log_file, out_name in mappings:
        content = read_log(log_file)
        if content != "(log file not found)":
            render_terminal_png(title, cmd, content, out_name, max_lines=60)
        else:
            print(f"Skipping {out_name} (missing {log_file})")


if __name__ == "__main__":
    main()
