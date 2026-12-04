import re
import zipfile
from xml.etree import ElementTree
from xml.sax.saxutils import escape

MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
RELS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PACKAGE = "http://schemas.openxmlformats.org/package/2006"
SHEET_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml"
HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
ILLEGAL = re.compile("[\x00-\x08\x0b\x0c\x0e-\x1f]")


def column_name(index):
    name = ""
    index += 1
    while index:
        index, rest = divmod(index - 1, 26)
        name = chr(65 + rest) + name
    return name


def column_index(reference):
    index = 0
    for letter in re.match(r"[A-Z]+", reference).group():
        index = index * 26 + ord(letter) - 64
    return index - 1


def cell_xml(value, reference):
    if value is None or value == "":
        return ""
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return f'<c r="{reference}"><v>{value}</v></c>'
    text = escape(ILLEGAL.sub("", str(value)), {"\r": "&#13;"})
    return f'<c r="{reference}" t="inlineStr"><is><t xml:space="preserve">{text}</t></is></c>'


def write_rows(path, header, rows):
    data = "".join(
        f'<row r="{r}">' + "".join(cell_xml(v, f"{column_name(c)}{r}") for c, v in enumerate(row)) + "</row>"
        for r, row in enumerate([header, *rows], 1))
    parts = {
        "[Content_Types].xml": f'<Types xmlns="{PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="{SHEET_TYPE}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="{SHEET_TYPE}.worksheet+xml"/></Types>',
        "_rels/.rels": f'<Relationships xmlns="{PACKAGE}/relationships"><Relationship Id="rId1" Type="{RELS}/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        "xl/workbook.xml": f'<workbook xmlns="{MAIN}" xmlns:r="{RELS}"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>',
        "xl/_rels/workbook.xml.rels": f'<Relationships xmlns="{PACKAGE}/relationships"><Relationship Id="rId1" Type="{RELS}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
        "xl/worksheets/sheet1.xml": f'<worksheet xmlns="{MAIN}"><sheetData>{data}</sheetData></worksheet>',
    }
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, body in parts.items():
            archive.writestr(zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0)), (HEAD + body).encode("utf-8"),
                             zipfile.ZIP_DEFLATED)


def text_of(element):
    runs = element.findall(f"{{{MAIN}}}t") + element.findall(f"{{{MAIN}}}r/{{{MAIN}}}t")
    return "".join(run.text or "" for run in runs)


def first_sheet(archive):
    sheet = ElementTree.fromstring(archive.read("xl/workbook.xml")).find(f"{{{MAIN}}}sheets/{{{MAIN}}}sheet")
    relations = ElementTree.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
    target = next(r.get("Target") for r in relations if r.get("Id") == sheet.get(f"{{{RELS}}}id"))
    return target.lstrip("/") if target.startswith("/") else f"xl/{target}"


def cell_text(cell, shared):
    kind = cell.get("t")
    if kind == "inlineStr":
        return text_of(cell.find(f"{{{MAIN}}}is"))
    value = cell.findtext(f"{{{MAIN}}}v") or ""
    if kind == "s":
        return shared[int(value)]
    return value[:-2] if value.endswith(".0") else value


def read_table(path):
    with zipfile.ZipFile(path) as archive:
        shared = []
        if "xl/sharedStrings.xml" in archive.namelist():
            shared = [text_of(item) for item in ElementTree.fromstring(archive.read("xl/sharedStrings.xml"))]
        root = ElementTree.fromstring(archive.read(first_sheet(archive)))
    table = []
    for row in root.iter(f"{{{MAIN}}}row"):
        values = {}
        for order, cell in enumerate(row.findall(f"{{{MAIN}}}c")):
            reference = cell.get("r")
            values[column_index(reference) if reference else order] = cell_text(cell, shared)
        if any(values.values()):
            table.append([values.get(i, "") for i in range(max(values) + 1)])
    return table


def read_dicts(path):
    table = read_table(path)
    if not table:
        return [], []
    header = table[0]
    return header, [{name: row[i] if i < len(row) else "" for i, name in enumerate(header)} for row in table[1:]]
