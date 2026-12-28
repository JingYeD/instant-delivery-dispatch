"""把 docs/06-结项/项目实践报告-v1.0.md 排版为可编辑 Word 报告。

生成后在 Microsoft Word 中更新域（尤其是自动目录）并另存/导出 PDF；
最终提交的 docx 已执行该步骤，报告中的目录为 Word 实际更新的结果。
"""

from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Mm, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "docs" / "06-结项" / "项目实践报告-v1.0.md"
OUT = ROOT / "submission" / "项目实践报告-同城即时配送智能派单系统-v1.0.docx"

BLACK = RGBColor(0, 0, 0)
NAVY = BLACK
GRAY = BLACK


def set_cn_font(
    run, name: str = "宋体", size: float | None = None, bold: bool | None = None
) -> None:
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    if size is not None:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold


def set_mixed_font(
    run,
    east_asia: str = "宋体",
    latin: str = "Times New Roman",
    size: float | None = None,
    bold: bool | None = None,
) -> None:
    run.font.name = latin
    run._element.rPr.rFonts.set(qn("w:eastAsia"), east_asia)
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
                    run.font.color.rgb = BLACK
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
                shade_cell(cell, "D9D9D9")
                for run in p.runs:
                    run.bold = True
    header_row = table.rows[0]._tr.get_or_add_trPr()
    repeat_header = OxmlElement("w:tblHeader")
    repeat_header.set(qn("w:val"), "true")
    header_row.append(repeat_header)
    for row in table.rows:
        row_props = row._tr.get_or_add_trPr()
        cant_split = OxmlElement("w:cantSplit")
        cant_split.set(qn("w:val"), "true")
        row_props.append(cant_split)
    doc.add_paragraph()


def add_toc(doc: Document) -> None:
    """Insert an automatic TOC field backed by the Word heading styles."""
    heading = doc.add_paragraph()
    heading.alignment = WD_ALIGN_PARAGRAPH.CENTER
    heading.paragraph_format.space_before = Pt(12)
    heading.paragraph_format.space_after = Pt(12)
    run = heading.add_run("目  录")
    set_mixed_font(run, size=18, bold=True)

    p = doc.add_paragraph()
    run = p.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = r'TOC \o "1-1" \h \z \u'
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    placeholder = OxmlElement("w:t")
    placeholder.text = "请在 Word 中右键更新域以生成目录。"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.append(begin)
    run._r.append(instr)
    run._r.append(separate)
    run._r.append(placeholder)
    run._r.append(end)
    doc.add_page_break()


def add_heading(
    doc: Document, text: str, level: int, size: float, before: float, after: float
) -> None:
    p = doc.add_paragraph(style=f"Heading {level}")
    run = p.add_run(text)
    set_cn_font(run, "微软雅黑", size, True)
    run.font.color.rgb = NAVY
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.keep_with_next = True


def cn_month(date_text: str) -> str:
    match = re.match(r"(\d{4})-(\d{2})", date_text.strip())
    if not match:
        return date_text
    digits = "〇一二三四五六七八九"
    months = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"]
    year, month = int(match.group(1)), int(match.group(2))
    year_text = "".join("〇" if c == "0" else digits[int(c)] for c in str(year))
    return f"{year_text}年{months[month - 1]}月"


def read_cover_meta(md: list[str]) -> dict[str, str]:
    rows: list[list[str]] = []
    for line in md:
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if all(re.fullmatch(r":?-{3,}:?", c) for c in cells if c):
                continue
            rows.append(cells)
        elif rows:
            break
    return {row[0]: row[1] for row in rows[1:] if len(row) >= 2}


def add_cover(doc: Document, meta: dict[str, str], title: str, subtitle: str) -> None:
    """按实验报告封面格式生成独立封面页。"""
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(36)
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(meta.get("学校/学院", "武汉大学计算机学院"))
    set_mixed_font(run, size=26, bold=True)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(meta.get("报告类型", "本科生项目实践报告"))
    set_mixed_font(run, size=26, bold=True)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(title)
    set_mixed_font(run, size=22, bold=True, east_asia="微软雅黑")
    run.font.color.rgb = NAVY

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(18)
    run = p.add_run(subtitle)
    set_mixed_font(run, size=13)
    run.font.color.rgb = GRAY

    fields = [
        ("专 业 名 称", meta.get("专业名称", "计算机科学与技术")),
        ("课 程 名 称", meta.get("课程名称", "软件工程（2026 秋季学期）")),
        ("指 导 教 师", meta.get("指导教师", "应时")),
        ("学 生 学 号", meta.get("学生学号", "2024302111388、2024302111394")),
        ("学 生 姓 名", meta.get("学生姓名", "谷承泽、段景涵")),
        ("项 目 版 本", meta.get("项目版本", "V1.0")),
        ("项 目 仓 库", meta.get("项目仓库", "dispatch/（Git main）")),
    ]
    for label, value in fields:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(1.05)
        p.paragraph_format.line_spacing = 1.35
        p.paragraph_format.space_after = Pt(4)
        run = p.add_run(f"{label}：{value}")
        set_mixed_font(run, size=14.5)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(26)
    run = p.add_run(cn_month(meta.get("日期", "2026-12-29")))
    set_mixed_font(run, size=18)

    doc.add_page_break()


def build() -> None:
    md = SRC.read_text(encoding="utf-8").splitlines()
    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Mm(210)
    sec.page_height = Mm(297)
    sec.top_margin = Inches(0.9)
    sec.bottom_margin = Inches(0.9)
    sec.left_margin = Inches(1.0)
    sec.right_margin = Inches(1.0)
    style = doc.styles["Normal"]
    style.font.name = "宋体"
    style.font.size = Pt(10.5)
    style.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")
    style.paragraph_format.line_spacing = 1.25
    style.paragraph_format.space_after = Pt(4)

    # 页眉/页脚：封面不显示页眉页脚，正文页码从 1 开始
    sec.different_first_page_header_footer = True
    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    hr = hp.add_run("同城即时配送智能派单系统 · 项目实践报告 v1.0")
    set_cn_font(hr, size=8.5, bold=False)
    hr.font.color.rgb = GRAY
    fp = sec.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_page_number(fp)
    pg_num_type = sec._sectPr.find(qn("w:pgNumType"))
    if pg_num_type is None:
        pg_num_type = OxmlElement("w:pgNumType")
        sec._sectPr.append(pg_num_type)
    pg_num_type.set(qn("w:start"), "0")

    meta = read_cover_meta(md)
    title = next(line[2:].strip() for line in md if line.startswith("# "))
    title = re.sub(r"\s*项目实践报告$", "", title)
    subtitle = next(
        line.strip()[2:-2]
        for line in md
        if line.strip().startswith("**") and line.strip().endswith("**")
    )
    add_cover(doc, meta, title, subtitle)
    add_toc(doc)
    update_fields = OxmlElement("w:updateFields")
    update_fields.set(qn("w:val"), "true")
    doc.settings.element.append(update_fields)
    index = next(i for i, line in enumerate(md) if line.startswith("## "))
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
                p.paragraph_format.keep_with_next = True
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
            continue
        if line.startswith("# "):
            add_heading(doc, line[2:].strip(), 1, 22, 0, 8)
        elif line.startswith("## "):
            add_heading(doc, line[3:].strip(), 1, 15, 12, 5)
        elif line.startswith("### "):
            add_heading(doc, line[4:].strip(), 2, 12, 8, 3)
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
