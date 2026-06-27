import os
import csv
from openpyxl import Workbook

csv_path = '/Users/sudhan/Desktop/Project/@TAT/antigravity/scratch/tone-and-trace-portfolio/messages.csv'
excel_paths = [
    '/Users/sudhan/Desktop/Project/@TAT/@tat request.xlsx',
    '/Users/sudhan/Desktop/Project/@TAT/ToneAndTrace request.xlsx'
]

def sync():
    if not os.path.exists(csv_path):
        print(f"CSV file not found at {csv_path}")
        return

    # Read CSV data
    rows = []
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.reader(f)
        for row in reader:
            rows.append(row)

    for excel_path in excel_paths:
        try:
            # Create directory if it doesn't exist
            os.makedirs(os.path.dirname(excel_path), exist_ok=True)

            wb = Workbook()
            ws = wb.active
            ws.title = "Quotes"

            for r_idx, row in enumerate(rows, 1):
                for c_idx, val in enumerate(row, 1):
                    ws.cell(row=r_idx, column=c_idx, value=val)

            # Auto-adjust column widths
            for col in ws.columns:
                max_len = max(len(str(cell.value or '')) for cell in col)
                col_letter = col[0].column_letter
                ws.column_dimensions[col_letter].width = max(max_len + 3, 10)

            wb.save(excel_path)
            print(f"Successfully synchronized {len(rows)-1} quotes to {excel_path}")
        except Exception as e:
            print(f"Error saving to {excel_path}: {e}")

if __name__ == '__main__':
    sync()
