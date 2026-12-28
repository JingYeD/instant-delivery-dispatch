"""把 docs/06-结项/项目实践报告-v1.0.md 排版为可编辑 Word 报告。"""

from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "docs" / "06-结项" / "项目实践报告-v1.0.md"
OUT = ROOT / "submission" / "项目实践报告-同城即时配送智能派单系统-v1.0.docx"

NAVY = RGBColor(0x1F, 0x38, 0x64)
GRAY = RGBColor(0x59, 0x59, 0x59)


def set_cn_font(run, name: str = "宋体", size: float | None = None, bold: bool | None = None) -> None:
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    if size is not None:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold


def add_rich(paragraph, text: str, size: float | None = None) -> None:
    # 报告里的本地 Markdown 链接只保留可读标题，避免 Word 中出现 [x](../path) 原文
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    for part in re.split(r"(\*\*.*?\*\*)", text):
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            set_cn_font(run, size=size, bold=True)
        else:
            for sub in re.split(r"(`[^`]+`)", part):
                if not sub:
                    continue
                run = paragraph.add_run(sub[1:-1] if sub.startswith("`") else sub)
                if sub.startswith("`"):
                    run.font.name = "Consolas"
                    run.font.color.rgb = RGBColor(0x1F, 0x4E, 0x79)
                else:
                    set_cn_font(run, size=size)
                if size is not None:
                    run.font.size = Pt(size)


def shade_cell(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def add_page_number(paragraph) -> None:
    run = paragraph.add_run("第 ")
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_end)
    paragraph.add_run(" 页")


def parse_table(lines: list[str]) -> list[list[str]]:
    rows = []
    for line in lines:
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if all(re.fullmatch(r":?-{3,}:?", c) for c in cells if c):
            continue
        rows.append(cells)
    return rows


def add_table(doc: Document, rows: list[list[str]]) -> None:
    ncols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=ncols)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for ri, row in enumerate(rows):
        for ci in range(ncols):
            cell = table.cell(ri, ci)
            cell.text = ""
            p = cell.paragraphs[0]
            add_rich(p, row[ci] if ci < len(row) else "", size=8.5)
            if ri == 0:
                shade_cell(cell, "D9E2F3")
                for run in p.runs:
                    run.bold = True
    doc.add_paragraph()


def build() -> None:
    md = SRC.read_text(encoding="utf-8").splitlines()
    doc = Document()
    sec = doc.sections[0]
    sec.top_margin = Inches(0.85)
    sec.bottom_margin = Inches(0.8)
    sec.left_margin = Inches(0.9)
    sec.right_margin = Inches(0.9)
    style = doc.styles["Normal"]
    style.font.name = "宋体"
    style.font.size = Pt(10.5)
    style.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")
    style.paragraph_format.line_spacing = 1.25
    style.paragraph_format.space_after = Pt(4)

    # 页眉/页脚
    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    hr = hp.add_run("同城即时配送智能派单系统 · 项目实践报告 v1.0")
    set_cn_font(hr, size=8.5, bold=False)
    hr.font.color.rgb = GRAY
    fp = sec.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_page_number(fp)

    first_table_done = False
    index = 0
    while index < len(md):
        line = md[index].rstrip()
        if not line.strip():
            index += 1
            continue
        if line.startswith("!["):
            m = re.match(r"!\[(.*?)\]\((.*?)\)", line)
            if m:
                img = (SRC.parent / m.group(2)).resolve()
                p = doc.add_paragraph()
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.add_run().add_picture(str(img), width=Inches(6.1))
            index += 1
            continue
        if line.startswith("```"):
            index += 1
            while index < len(md) and not md[index].startswith("```"):
                p = doc.add_paragraph()
                run = p.add_run(md[index].rstrip())
                run.font.name = "Consolas"
                run.font.size = Pt(8.5)
                index += 1
            index += 1
            continue
        if line.startswith("|"):
            block = []
            while index < len(md) and md[index].startswith("|"):
                block.append(md[index])
                index += 1
            add_table(doc, parse_table(block))
            if not first_table_done:
                doc.add_page_break()
                first_table_done = True
            continue
        if line.startswith("# "):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = p.add_run(line[2:].strip())
            set_cn_font(run, "微软雅黑", 22, True)
            run.font.color.rgb = NAVY
            p.paragraph_format.space_after = Pt(8)
        elif line.startswith("## "):
            p = doc.add_paragraph()
            run = p.add_run(line[3:].strip())
            set_cn_font(run, "微软雅黑", 15, True)
            run.font.color.rgb = NAVY
            p.paragraph_format.space_before = Pt(12)
            p.paragraph_format.space_after = Pt(5)
        elif line.startswith("### "):
            p = doc.add_paragraph()
            run = p.add_run(line[4:].strip())
            set_cn_font(run, "微软雅黑", 12, True)
            run.font.color.rgb = NAVY
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(3)
        elif line.startswith("- "):
            p = doc.add_paragraph(style="List Bullet")
            add_rich(p, line[2:].strip())
            p.paragraph_format.space_after = Pt(2)
        elif line.startswith("> "):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.25)
            run = p.add_run(line[2:].strip())
            set_cn_font(run, size=9)
            run.italic = True
            run.font.color.rgb = GRAY
        elif line.startswith("图 "):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = p.add_run(line)
            set_cn_font(run, size=9)
            run.font.color.rgb = GRAY
        elif line.startswith("---"):
            pass
        elif line.startswith("**") and line.endswith("**") and index < 8:
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = p.add_run(line.strip("*"))
            set_cn_font(run, "微软雅黑", 13, False)
            run.font.color.rgb = GRAY
        else:
            p = doc.add_paragraph()
            p.paragraph_format.first_line_indent = Inches(0.24)
            add_rich(p, line.strip())
        index += 1

    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT)
    print("saved", OUT)


if __name__ == "__main__":
    build()
