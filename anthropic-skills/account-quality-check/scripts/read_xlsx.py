#!/usr/bin/env python3
"""Read the input XLSX and print its structure + first few rows for confirmation."""
import sys, json
import openpyxl

def read_xlsx(path):
    wb = openpyxl.load_workbook(path)
    # Use the first non-summary sheet
    sheet_names = [s for s in wb.sheetnames if "summary" not in s.lower()]
    ws = wb[sheet_names[0]]

    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        print(json.dumps({"error": "Empty sheet"}))
        return

    # Find header row (first row with actual column names)
    header = None
    data_start = 0
    for i, row in enumerate(rows):
        non_empty = [c for c in row if c and str(c).strip()]
        if len(non_empty) >= 3:
            header = [str(c).strip() if c else "" for c in row]
            data_start = i + 1
            break

    if not header:
        print(json.dumps({"error": "Could not find header row"}))
        return

    companies = []
    for row in rows[data_start:]:
        if not any(row):
            continue
        # Skip section header rows (merged cells / vertical labels)
        first_val = str(row[0]).strip() if row[0] else ""
        if first_val.startswith("▸") or first_val.startswith("▶"):
            continue
        record = {}
        for col, val in zip(header, row):
            if col:
                record[col] = val
        # Only include rows that have a company name
        name = record.get("Company") or record.get("company") or record.get("Name")
        if name and str(name).strip():
            companies.append(record)

    output = {
        "sheet": sheet_names[0],
        "columns": header,
        "total_companies": len(companies),
        "sample": companies[:5],
        "all": companies
    }
    print(json.dumps(output, default=str, indent=2))

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 read_xlsx.py <path_to_xlsx>")
        sys.exit(1)
    read_xlsx(sys.argv[1])
