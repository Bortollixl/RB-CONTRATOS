import zipfile
import re
import sys

path = sys.argv[1] if len(sys.argv) > 1 else 'public/templates/contrato.docx'
print(f"Inspecting: {path}")

with zipfile.ZipFile(path, 'r') as z:
    for name in z.namelist():
        print(name)

    with z.open('word/document.xml') as f:
        content = f.read().decode('utf-8', errors='replace')
        vars_found = re.findall(r'\{\{([^}]+)\}\}', content)
        print('\n=== VARIABLES FOUND ===')
        for v in vars_found:
            print(repr(v.strip()))
