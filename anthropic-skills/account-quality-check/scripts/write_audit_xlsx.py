#!/usr/bin/env python3
"""
Write the QC-annotated XLSX file.

Usage:
    python3 write_audit_xlsx.py <input_xlsx_path> <audit_json_path> <output_xlsx_path>

The audit_json_path must point to a JSON file with this structure:
[
  {
    "company": "Mamaearth",
    "qc_status": "GREEN",          # GREEN | YELLOW | RED
    "location_check": "PASS",      # PASS | WARN | FAIL
    "scale_check": "PASS",
    "vertical_check": "PASS",
    "relevance_check": "PASS",     # PASS | WARN | FAIL | N/A
    "qc_notes": "Confirmed Bengaluru HQ; ~2500 employees; D2C brand",
    "verified_source": "https://..."
  },
  ...
]
"""
import sys, json, openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from collections import Counter

STATUS_FILLS = {
    "GREEN":  PatternFill("solid", fgColor="C6EFCE"),
    "YELLOW": PatternFill("solid", fgColor="FFEB9C"),
    "RED":    PatternFill("solid", fgColor="FFC7CE"),
}
STATUS_FONTS = {
    "GREEN":  Font(name="Calibri", size=10, color="276221", bold=True),
    "YELLOW": Font(name="Calibri", size=10, color="9C5700", bold=True),
    "RED":    Font(name="Calibri", size=10, color="9C0006", bold=True),
}
CHECK_FILLS = {
    "PASS": PatternFill("solid", fgColor="EBF7F0"),
    "WARN": PatternFill("solid", fgColor="FFFAEB"),
    "FAIL": PatternFill("solid", fgColor="FEF3ED"),
    "N/A":  PatternFill("solid", fgColor="F5F5F5"),
}

def check_icon(val):
    return {"PASS": "✅", "WARN": "⚠️", "FAIL": "❌", "N/A": "—"}.get(val, val)

def status_icon(val):
    return {"GREEN": "✅ GREEN", "YELLOW": "⚠️ YELLOW", "RED": "❌ RED"}.get(val, val)

def write_audit(input_path, audit_json_path, output_path):
    # Load original workbook
    wb_orig = openpyxl.load_workbook(input_path)
    sheet_names = [s for s in wb_orig.sheetnames if "summary" not in s.lower()]
    ws_orig = wb_orig[sheet_names[0]]

    # Load audit results
    with open(audit_json_path) as f:
        audit_data = json.load(f)
    audit_map = {str(a["company"]).strip().lower(): a for a in audit_data}

    # Create new workbook
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "QC Audited Companies"

    HEADER_FILL = PatternFill("solid", fgColor="1B3A5C")
    QC_HEADER_FILL = PatternFill("solid", fgColor="2D5986")

    # Read original headers
    orig_rows = list(ws_orig.iter_rows(values_only=True))
    header_row = None
    header_idx = 0
    for i, row in enumerate(orig_rows):
        non_empty = [c for c in row if c and str(c).strip()]
        if len(non_empty) >= 3 and not (str(row[0] or "").startswith("▸")):
            header_row = list(row)
            header_idx = i
            break

    if not header_row:
        print("ERROR: Could not find header row")
        sys.exit(1)

    orig_headers = [str(c).strip() if c else "" for c in header_row]
    qc_headers = ["QC Status", "Location", "Scale", "Vertical", "Relevance", "QC Notes", "Verified Source"]
    all_headers = orig_headers + qc_headers

    # Write headers
    ws.row_dimensions[1].height = 28
    for ci, h in enumerate(all_headers, 1):
        cell = ws.cell(row=1, column=ci, value=h)
        cell.fill = QC_HEADER_FILL if h in qc_headers else HEADER_FILL
        cell.font = Font(bold=True, color="FFFFFF", name="Calibri", size=11)
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

    # Set column widths
    base_widths = [5, 32, 28, 34, 30, 50, 20, 10, 18, 18, 12, 12]
    qc_widths = [14, 10, 10, 10, 12, 45, 30]
    all_widths = base_widths[:len(orig_headers)] + qc_widths
    for i, w in enumerate(all_widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w

    thin_border = Border(bottom=Side(style='thin', color='DDDDDD'))
    row_num = 2
    matched = 0

    for orig_row in orig_rows[header_idx + 1:]:
        if not any(orig_row):
            continue
        first = str(orig_row[0] or "").strip()
        # Section headers
        if first.startswith("▸") or first.startswith("▶"):
            ws.row_dimensions[row_num].height = 20
            sc = ws.cell(row=row_num, column=1, value=first)
            sc.font = Font(bold=True, color="1B3A5C", name="Calibri", size=10)
            sc.fill = PatternFill("solid", fgColor="D9E1F2")
            ws.merge_cells(start_row=row_num, start_column=1,
                           end_row=row_num, end_column=len(all_headers))
            row_num += 1
            continue

        # Write original columns
        ws.row_dimensions[row_num].height = 18
        for ci, val in enumerate(orig_row, 1):
            c = ws.cell(row=row_num, column=ci, value=val)
            c.font = Font(name="Calibri", size=10)
            c.alignment = Alignment(vertical="center")
            c.border = thin_border

        # Find audit record by company name (column index 1, 0-based)
        company_name = str(orig_row[1] or "").strip().lower() if len(orig_row) > 1 else ""
        audit = audit_map.get(company_name, {})
        if audit:
            matched += 1

        qc_status = audit.get("qc_status", "YELLOW")
        cols = [
            status_icon(qc_status),
            check_icon(audit.get("location_check", "WARN")),
            check_icon(audit.get("scale_check", "WARN")),
            check_icon(audit.get("vertical_check", "WARN")),
            check_icon(audit.get("relevance_check", "N/A")),
            audit.get("qc_notes", "Pending verification"),
            audit.get("verified_source", ""),
        ]
        base_col = len(orig_headers) + 1
        for i, val in enumerate(cols):
            c = ws.cell(row=row_num, column=base_col + i, value=val)
            c.font = STATUS_FONTS.get(qc_status, Font(name="Calibri", size=10)) if i == 0 else Font(name="Calibri", size=10)
            c.fill = STATUS_FILLS.get(qc_status, PatternFill()) if i == 0 else PatternFill()
            c.alignment = Alignment(vertical="center", wrap_text=(i in [5, 6]))
            c.border = thin_border

        row_num += 1

    ws.freeze_panes = "B2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(all_headers))}1"

    # ── QC Summary sheet ──
    ws2 = wb.create_sheet("QC Summary")
    ws2.column_dimensions['A'].width = 35
    ws2.column_dimensions['B'].width = 12
    ws2.column_dimensions['C'].width = 40

    status_counts = Counter(a.get("qc_status", "YELLOW") for a in audit_data)
    fail_reasons = []
    for a in audit_data:
        for check in ["location_check", "scale_check", "vertical_check", "relevance_check"]:
            if a.get(check) == "FAIL":
                fail_reasons.append(check.replace("_check","").title())
            elif a.get(check) == "WARN":
                fail_reasons.append(f"{check.replace('_check','').title()} (warn)")
    top_reasons = Counter(fail_reasons).most_common(5)

    ws2.cell(1,1,"QC Summary").font = Font(bold=True, size=14, name="Calibri")
    ws2.merge_cells("A1:C1")
    ws2.cell(3,1,"Status"); ws2.cell(3,2,"Count"); ws2.cell(3,3,"% of total")
    for c in [1,2,3]:
        ws2.cell(3,c).font = Font(bold=True, color="FFFFFF"); ws2.cell(3,c).fill = HEADER_FILL

    total = len(audit_data)
    for i, (status, cnt) in enumerate([("GREEN", status_counts.get("GREEN",0)),
                                        ("YELLOW", status_counts.get("YELLOW",0)),
                                        ("RED", status_counts.get("RED",0))], 4):
        ws2.cell(i,1, status_icon(status))
        ws2.cell(i,2, cnt)
        ws2.cell(i,3, f"{round(cnt/total*100,1)}%" if total else "0%")
        ws2.cell(i,1).fill = STATUS_FILLS[status]

    ws2.cell(8,1,"Top Flag Reasons").font = Font(bold=True)
    for j, (reason, cnt) in enumerate(top_reasons, 9):
        ws2.cell(j,1, reason); ws2.cell(j,2, cnt)

    recs = []
    red_count = status_counts.get("RED", 0)
    yellow_count = status_counts.get("YELLOW", 0)
    if red_count: recs.append(f"Remove {red_count} RED companies from the list")
    if yellow_count: recs.append(f"Manually verify {yellow_count} YELLOW companies before outreach")
    ws2.cell(9 + len(top_reasons) + 1, 1, "Recommendations").font = Font(bold=True)
    for k, rec in enumerate(recs, 9 + len(top_reasons) + 2):
        ws2.cell(k, 1, f"• {rec}")

    wb.save(output_path)
    print(f"✅ Audit XLSX saved: {output_path}")
    print(f"   Matched {matched}/{total} companies to audit results")
    print(f"   GREEN: {status_counts.get('GREEN',0)} | YELLOW: {status_counts.get('YELLOW',0)} | RED: {status_counts.get('RED',0)}")

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python3 write_audit_xlsx.py <input_xlsx> <audit_json> <output_xlsx>")
        sys.exit(1)
    write_audit(sys.argv[1], sys.argv[2], sys.argv[3])
