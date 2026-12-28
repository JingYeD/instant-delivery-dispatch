"""生成结项答辩 PPTX（16:9，12 页，基于实际实验结果）。"""

from __future__ import annotations

from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "submission" / "项目结项答辩-同城即时配送智能派单系统-v1.0.pptx"
FIG = ROOT / "results" / "figures"

NAVY = RGBColor(0x1F, 0x38, 0x64)
BLUE = RGBColor(0x2B, 0x5C, 0xE6)
TEAL = RGBColor(0x10, 0x91, 0x7F)
ORANGE = RGBColor(0xD9, 0x67, 0x0F)
RED = RGBColor(0xC0, 0x39, 0x4B)
GRAY = RGBColor(0x55, 0x64, 0x7B)
LIGHT = RGBColor(0xF2, 0xF6, 0xFB)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
FONT = "Microsoft YaHei"
SW = Inches(13.333)
SH = Inches(7.5)


def set_font(run, size: float, color: RGBColor = NAVY, bold: bool = False) -> None:
    run.font.name = FONT
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color


def add_box(slide, x, y, w, h, fill=None, line=None, radius=True, shape=MSO_SHAPE.ROUNDED_RECTANGLE):
    if fill is None and line is None:
        return None
    sp = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    if fill is None:
        sp.fill.background()
    else:
        sp.fill.solid()
        sp.fill.fore_color.rgb = fill
    if line is None:
        sp.line.fill.background()
    else:
        sp.line.color.rgb = line
        sp.line.width = Pt(1.5)
    sp.shadow.inherit = False
    return sp


def add_text(slide, x, y, w, h, text, size=18, color=NAVY, bold=False, align=PP_ALIGN.LEFT,
             anchor=MSO_ANCHOR.TOP, fill=None, line=None, margin=0.08, spacing=1.05):
    if fill is not None or line is not None:
        add_box(slide, x, y, w, h, fill, line)
    tb = slide.shapes.add_textbox(Inches(x + margin), Inches(y + margin), Inches(w - 2 * margin), Inches(h - 2 * margin))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = 0
    tf.margin_top = tf.margin_bottom = 0
    lines = text.split("\n")
    for i, line_text in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = spacing
        run = p.add_run()
        run.text = line_text
        set_font(run, size, color, bold)
    return tb


def add_bullets(slide, x, y, w, h, items, size=20, color=NAVY, bullet_color=TEAL, gap=10):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        if isinstance(item, tuple):
            head, body = item
        else:
            head, body = None, item
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(gap)
        p.line_spacing = 1.08
        r0 = p.add_run()
        r0.text = "●  "
        set_font(r0, size - 6, bullet_color, True)
        if head:
            rh = p.add_run()
            rh.text = head + "  "
            set_font(rh, size, color, True)
            rb = p.add_run()
            rb.text = body
            set_font(rb, size, color, False)
        else:
            rb = p.add_run()
            rb.text = body
            set_font(rb, size, color, False)
    return tb


def new_slide(prs, kicker: str, title: str, page: int | None = None):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    if page is None:
        page = len(prs.slides)
    bg = slide.background.fill
    bg.solid()
    bg.fore_color.rgb = WHITE
    add_box(slide, 0, 0, 13.333, 0.13, NAVY, shape=MSO_SHAPE.RECTANGLE)
    add_text(slide, 0.65, 0.33, 11.8, 0.35, kicker, 12, TEAL, True)
    add_text(slide, 0.65, 0.68, 12.0, 0.65, title, 29, NAVY, True)
    add_text(slide, 12.4, 7.05, 0.5, 0.25, f"{page:02d}", 11, GRAY, False, PP_ALIGN.RIGHT)
    add_text(slide, 0.65, 7.08, 8.5, 0.25, "同城即时配送智能派单系统 · 项目结项答辩", 9, GRAY)
    return slide


def add_image_fit(slide, path: Path, x, y, w, h):
    pic = slide.shapes.add_picture(str(path), Inches(x), Inches(y), width=Inches(w))
    if pic.height > Inches(h):
        ratio = Inches(h) / pic.height
        pic.height = Inches(h)
        pic.width = int(pic.width * ratio)
    return pic


def add_table(slide, x, y, w, h, rows, col_widths=None, font_size=14, header_fill=NAVY, alt_fill=RGBColor(0xEE, 0xF3, 0xF9)):
    shape = slide.shapes.add_table(len(rows), len(rows[0]), Inches(x), Inches(y), Inches(w), Inches(h))
    table = shape.table
    if col_widths:
        for i, cw in enumerate(col_widths):
            table.columns[i].width = Inches(cw)
    for ri, row in enumerate(rows):
        for ci, value in enumerate(row):
            cell = table.cell(ri, ci)
            cell.text = ""
            cell.margin_left = cell.margin_right = Inches(0.06)
            cell.margin_top = cell.margin_bottom = Inches(0.025)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.LEFT if ci == 0 else PP_ALIGN.CENTER
            run = p.add_run()
            run.text = value
            set_font(run, font_size, WHITE if ri == 0 else NAVY, ri == 0)
            if ri == 0:
                cell.fill.solid()
                cell.fill.fore_color.rgb = header_fill
            else:
                cell.fill.solid()
                cell.fill.fore_color.rgb = alt_fill if ri % 2 == 0 else WHITE
    return shape


def build() -> None:
    prs = Presentation()
    prs.slide_width = SW
    prs.slide_height = SH
    blank = prs.slide_layouts[6]

    # ---------- 1 cover ----------
    slide = prs.slides.add_slide(blank)
    bg = slide.background.fill
    bg.solid()
    bg.fore_color.rgb = NAVY
    add_box(slide, 0, 0, 0.22, 7.5, TEAL, shape=MSO_SHAPE.RECTANGLE)
    add_text(slide, 1.0, 1.45, 11, 0.4, "《软件工程》课程项目实践 · 结项答辩", 16, RGBColor(0x9F, 0xD8, 0xF0), True)
    add_text(slide, 1.0, 2.05, 11.4, 1.0, "同城即时配送智能派单系统", 44, WHITE, True)
    add_text(slide, 1.0, 3.15, 11.2, 0.6, "异质路网上的在线调度决策与仿真实验平台", 24, RGBColor(0xD6, 0xE4, 0xF5))
    add_box(slide, 1.0, 4.1, 1.4, 0.06, ORANGE, shape=MSO_SHAPE.RECTANGLE)
    add_text(slide, 1.0, 4.55, 10.5, 1.1, "汇报人：谷承泽 2024302111388　段景涵 2024302111394\n《软件工程》课程项目实践 · 2026-12-28", 17, RGBColor(0xD6, 0xE4, 0xF5))
    add_text(slide, 1.0, 6.55, 10.5, 0.35, "仓库：dispatch/　|　87 Python + 3 Vue tests　|　覆盖率 87.54%　|　K8 0.249s ≤ 1.5s", 13, RGBColor(0x9F, 0xD8, 0xF0))

    # ---------- 2 problem ----------
    slide = new_slide(prs, "01 · 问题", "四个约束同时成立，才是这道题")
    cards = [
        ("在线性", "订单边到边派\n每次只能用\n当下可见状态", BLUE),
        ("不确定性", "出餐、行程、取消\n都不可完全预知\n猜错会改变最优", ORANGE),
        ("耦合性", "派给谁，取决于\n他手上有什么单；\n他的单又取决于派", TEAL),
        ("异质性", "主干道快、支路慢\n单行线、时变拥堵\n直线距离失效", RGBColor(0x7C, 0x3A, 0xED)),
    ]
    for i, (head, body, color) in enumerate(cards):
        x = 0.65 + i * 3.1
        add_box(slide, x, 1.75, 2.85, 3.55, LIGHT, line=color)
        add_text(slide, x + 0.18, 1.95, 2.5, 0.45, head, 22, color, True)
        add_text(slide, x + 0.18, 2.6, 2.5, 2.3, body, 16.5, NAVY)
        add_text(slide, x + 0.18, 4.85, 2.5, 0.3, f"0{i+1}", 26, color, True, PP_ALIGN.RIGHT)
    add_box(slide, 0.65, 5.7, 12.0, 0.8, NAVY)
    add_text(slide, 0.9, 5.86, 11.5, 0.5, "目标：准时率最大 · 送达时长长尾最短 · 区域履约不失衡　　|　　原 MVP 不做：元启发式 / 业务 CRUD / 内生拥堵（业务后台已作扩展追加）", 15, WHITE, True)
    # ---------- 3 architecture ----------
    slide = new_slide(prs, "02 · 方案", "五个模块 + 一项横切能力")
    add_image_fit(slide, FIG / "fig_architecture.png", 0.55, 1.5, 12.2, 5.2)
    add_text(slide, 0.65, 6.72, 12.0, 0.3, "依赖方向清晰：domain ← dispatch ← simulation ← experiment ← web；S0–S3/S0n/S2r/S3r 通过同一注册表接入", 13, GRAY)

    # ---------- 4 core algorithm ----------
    slide = new_slide(prs, "03 · 派单核心", "外层容量匹配 × 内层取送插入")
    add_box(slide, 0.65, 1.65, 5.9, 4.75, LIGHT, line=BLUE)
    add_text(slide, 0.9, 1.85, 5.4, 0.45, "内层插入：怎么插进他的现有路线", 22, BLUE, True)
    add_bullets(slide, 0.9, 2.45, 5.4, 2.0, [
        "穷举新单的取、送两站插入位置",
        "k 个在途单：C(2k+2, 2) = 6 / 15 / 28 / 45",
        "校验先取后送、容量、可达、时间窗",
        "k≤4 穷举可行 → 不引入元启发式",
    ], 16, NAVY, BLUE, 5)
    add_text(slide, 0.9, 4.85, 5.4, 1.2, "外层次：把“订单→骑手容量副本”扩成方阵\n节点复制 k 份 + 每单 1 个虚拟列 D（本批不派）\n→ 匈牙利算法精确求最小费用指派", 15, NAVY)
    add_box(slide, 6.85, 1.65, 5.8, 4.75, LIGHT, line=ORANGE)
    add_text(slide, 7.1, 1.85, 5.3, 0.45, "成本函数：不是谁近就派给谁", 22, ORANGE, True)
    add_text(slide, 7.1, 2.48, 5.3, 0.8, "c(i,j) = w1·Δ里程 + w2·Δ松弛度\n　　　　+ w3·Δ等餐（+ w_sla·ΔSLA）", 18, NAVY, True)
    add_bullets(slide, 7.1, 3.5, 5.3, 1.8, [
        "三项先候选集内 min-max 归一化再加权",
        "Δ 松弛度 = 新单绕行 + 既有单被推迟秒数",
        "Δ 等餐：预测出餐 − 到达商家的等待增量",
    ], 16, NAVY, ORANGE, 6)
    add_text(slide, 7.1, 5.45, 5.25, 0.7, "D-010 校准权重 w=(.30,.30,0,+.40)\n初版 w=(.4,.4,.2,.2) 的负结果保留为历史", 13, GRAY)

    # ---------- 5 strategy design ----------
    slide = new_slide(prs, "04 · 策略", "四种策略：2×2 消融，同种子配对")
    rows = [
        ["", "逐单贪心（greedy）", "批量匹配 + 插入"],
        ["仅基础信息", "S0  基线", "S1  算法净效应 = S1−S0"],
        ["基础 + 出餐预测 + SLA", "S2 / S2c  信息净效应", "S3 / S3c  完整方案；交互 ≈ S3c−S2c"],
    ]
    add_table(slide, 0.75, 1.75, 11.85, 2.7, rows, [2.55, 4.3, 5.0], 18)
    add_text(slide, 0.85, 4.85, 11.7, 0.35, "同 seed 共用同一订单流、出餐真值、行程噪声、取消（CRN）", 18, NAVY, True)
    add_bullets(slide, 0.85, 5.3, 11.7, 1.1, [
        "D-010 后 S2/S3 默认使用校准权重，验证口径记为 S2c/S3c；另补 S0n 字面最近骑手基线",
        "每组 ≥5 seeds，报告均值与 95% t 置信区间；消融关闭候选剪枝",
    ], 14, NAVY, TEAL, 3)

    # ---------- 6 simulation ----------
    slide = new_slide(prs, "05 · 仿真与实验平台", "可复现是硬指标，不是口号")
    blocks = [
        ("五路独立随机流", "orders · meal · travel\ncancel · environment\nSHA-256(master:stream)", BLUE),
        ("默认场景", "1000单/日（约）\n60骑手·容量3\n5分钟派单 · 每小时拥堵快照", TEAL),
        ("离散事件引擎", "最小堆 + 确定性tie-break\n到达/等餐/取送/超时/取消\n暂停·继续·事件回放", ORANGE),
        ("实验与指标", "K1–K8 + 原始计数\n95% CI · 配对效应分解\nCSV / JSON / 图表导出", RGBColor(0x7C, 0x3A, 0xED)),
    ]
    for i, (head, body, color) in enumerate(blocks):
        x = 0.65 + i * 3.1
        add_box(slide, x, 1.75, 2.85, 3.1, LIGHT, line=color)
        add_text(slide, x + 0.15, 1.93, 2.55, 0.4, head, 19, color, True)
        add_text(slide, x + 0.15, 2.5, 2.55, 2.1, body, 14.5, NAVY)
    add_box(slide, 0.65, 5.15, 12.0, 1.45, NAVY)
    add_text(slide, 0.9, 5.32, 11.5, 1.1, "K9 复现性实测：主场景 seed=42，S0–S3 各连续运行两次——\n事件日志一致 ✓　订单生命周期记录一致 ✓　确定性指标摘要相同 ✓", 18, WHITE, True)

    # ---------- 7 main results ----------
    slide = new_slide(prs, "06 · 主结果", "D-010 校准验证：S2c 守住准时率并缩短长尾")
    add_image_fit(slide, FIG / "fig_k1_main.png", 0.55, 1.55, 6.4, 4.75)
    rows = [
        ["策略", "K1 准时率", "K2 P95(s)", "K4 空驶率"],
        ["S0", "0.988 ± 0.005", "2294.4 ± 63.7", "0.109 ± 0.007"],
        ["S1", "0.984 ± 0.006", "2289.7 ± 93.1", "0.111 ± 0.004"],
        ["S2c", "0.996 ± 0.003", "2136.8 ± 90.8", "0.121 ± 0.004"],
        ["S3c", "0.994 ± 0.004", "2169.3 ± 76.8", "0.121 ± 0.004"],
    ]
    add_table(slide, 7.1, 1.7, 5.55, 2.65, rows, [0.65, 1.55, 1.75, 1.6], 12.5)
    add_text(slide, 7.1, 4.45, 5.55, 1.9, "S2c−S0（配对）：K1 +0.83 个百分点\nP95 −157.5 秒　|　空驶率 +0.012\n初版 v0.1 负结果保留为过程证据\nD-010 验证 seeds 2001–2005 一次通过", 14.5, TEAL, True)
    add_text(slide, 7.1, 6.35, 5.55, 0.4, "均值 ± 95% CI，n=5 seeds；ε=0.10；1000 单/日", 10.5, GRAY)

    # ---------- 8 epsilon ----------
    slide = new_slide(prs, "07 · ε 敏感性", "校准后 S2c 在三个 ε 下均高于 S0")
    add_image_fit(slide, FIG / "fig_epsilon_k1.png", 0.55, 1.55, 7.2, 4.75)
    add_bullets(slide, 8.0, 1.75, 4.8, 4.0, [
        ("S0 / S1 完全平：", "不使用预测，三档 ε 相同；CRN 校验"),
        ("S2c：", "K1 0.997 → 0.996 → 0.998"),
        ("S3c：", "K1 0.993 → 0.992 → 0.993"),
        ("S2c−S0：", "K1 +0.73~0.92pp，P95 −160~−185s，CI 不跨 0"),
    ], 16.0, NAVY, TEAL, 9)
    add_box(slide, 8.0, 5.55, 4.75, 1.05, LIGHT, line=ORANGE)
    add_text(slide, 8.18, 5.7, 4.4, 0.75, "旧 v0.1：S2/S3 随 ε 变差，ε=0 也不如 S0\nD-010 校准后该负结果消失（5 seed）", 13.5, ORANGE, True)

    # ---------- 9 diagnosis ----------
    slide = new_slide(prs, "08 · 诊断与修正", "不是没跑通，是目标函数没对齐")
    add_bullets(slide, 0.75, 1.65, 11.9, 3.7, [
        ("初版根因：", "等餐/SLA 与里程/松弛同层 min-max；省等餐压过准时风险 → 空驶 .109→.242，P95 +245s"),
        ("校准验证：", "探索 seeds 1001/1002 选 D-010；验证 seeds 2001–2005 未参与调参，S2c K1 +0.83pp、P95 −157.5s"),
        ("字面基线：", "S0n 最近骑手 K1 仅 0.921；S2c 相对 S0n K1 +7.53pp、P95 −888s（5/5 种子）"),
        ("代价：", "S2c 空驶率 +0.012（0.109→0.121）；K1/P95 改善更大，按目标优先级可接受"),
    ], 17.5, NAVY, TEAL, 10)
    add_box(slide, 0.75, 5.75, 11.85, 0.9, NAVY)
    add_text(slide, 1.0, 5.92, 11.4, 0.55, "结论：权重是主因；校准后预测/SLA 增强提升 K1 与 P95，S2c 最稳。", 18, WHITE, True)

    # ---------- 10 engineering ----------
    slide = new_slide(prs, "09 · 工程质量", "能跑、可测、可复现、可解释")
    add_bullets(slide, 0.7, 1.65, 6.25, 4.8, [
        ("87 Python + 3 Vue 测试：", "13 个 Python 测试文件 + 3 个组件测试，全部通过"),
        ("覆盖率 87.54%：", "核心模块多数 89–97%；ruff / mypy --strict 全过"),
        ("K8 单批 ≤0.249s：", "目标 ≤1.5s；200×200 矩阵峰值 RSS 233–235MB"),
        ("性能：", "初版单日 >180s → 反图距离表后 S0 28s、后续 3–15s"),
        ("工程：", "Vue 3 + Vite/Leaflet、登录/用户/订单 CRUD、台账派单、历史管理、Web 批量实验、Docker/CI"),
        ("仍待完成：", "视频、用户试用与正式评审会签"),
    ], 16.0, NAVY, TEAL, 8)
    add_image_fit(slide, FIG / "fig_k8_benchmark.png", 6.95, 1.85, 5.7, 4.4)
    add_text(slide, 7.0, 6.2, 5.6, 0.3, "图：K8 冷缓存单批耗时（原始数据 results/benchmarks）", 10.5, GRAY)

    # ---------- 11 deliverables ----------
    slide = new_slide(prs, "10 · 交付物", "可编辑源文件 + 原始数据 + 一键复跑")
    add_box(slide, 0.65, 1.65, 5.9, 4.9, LIGHT, line=TEAL)
    add_text(slide, 0.9, 1.83, 5.4, 0.4, "代码与运行", 21, TEAL, True)
    add_text(slide, 0.9, 2.38, 5.4, 3.9,
             "src/dispatch：domain / dispatch / simulation / experiment / web\n\n"
             "python -m dispatch experiment --config configs/experiment-main.yaml\n"
             "python -m dispatch repro --config configs/experiment-main.yaml\n"
             "python -m dispatch benchmark\n"
             "python -m dispatch web --port 8000\n"
             "python scripts/run_calibrated_epsilon_scan.py\n\n"
             "FastAPI：runs / replay / explanations + auth/users/orders\n"
             "Vue 3 调度台：指标表 · Canvas/真实地图 · 策略切换 · 业务后台/台账派单 · 历史管理 · 批量实验",
             14.0, NAVY)
    add_box(slide, 6.8, 1.65, 5.85, 4.9, LIGHT, line=BLUE)
    add_text(slide, 7.05, 1.83, 5.4, 0.4, "数据、文档与提交", 21, BLUE, True)
    add_text(slide, 7.05, 2.38, 5.4, 3.95,
             "results/experiments：D-010 验证 · S0n 基线 · 校准 ε 扫描 · 200×200 矩阵\n"
             "results/benchmarks：K8 · 200×200 峰值 RSS\n"
             "docs/：规划/需求/设计/测试/过程/结项\n"
             "submission/：项目实践报告.docx · 结项答辩.pptx\n"
             "tests/：87 Python + 3 Vue；覆盖率报告\n"
             "CI：GitHub Actions Docker build + 容器冒烟通过",
             14.0, NAVY)
    add_text(slide, 0.75, 6.72, 11.8, 0.3, "所有图表由正式 results 数据生成；报告可编辑；原始实验可用固定 seed 重跑。", 12.5, GRAY)

    # ---------- 12 summary ----------
    slide = new_slide(prs, "11 · 总结", "做成了什么，还差什么")
    add_box(slide, 0.65, 1.65, 5.9, 4.45, LIGHT, line=TEAL)
    add_text(slide, 0.9, 1.83, 5.4, 0.4, "已完成", 22, TEAL, True)
    add_bullets(slide, 0.9, 2.4, 5.4, 3.5, [
        "异质路网 + 两层分解派单 + S0–S3 + 改派/剪枝",
        "五路随机流 + K1–K8 + 批处理效应分解",
        "D-010 校准验证 + S0n 基线 + 校准 ε 扫描",
        "200×200 完整日矩阵 + 峰值 RSS；Vue/Docker/CI",
        "用户管理 / 订单 CRUD / 台账派单 / 真实地图",
        "历史运行管理（时间/名称/重命名/删除）",
        "Web 批量实验（seeds × ε × 策略）",
        "87 Python + 3 Vue tests、87.54% 覆盖、K8/K9",
    ], 15.0, NAVY, TEAL, 8)
    add_box(slide, 6.8, 1.65, 5.85, 4.45, LIGHT, line=ORANGE)
    add_text(slide, 7.05, 1.83, 5.4, 0.4, "下一步", 22, ORANGE, True)
    add_bullets(slide, 7.05, 2.4, 5.4, 3.5, [
        "最终报告/PPT 审阅与提交",
        "需求设计会签",
        "用户试用、视频与最终提交包",
        "更多种子/规模的扩展验证（可选）",
        "K7 归因口径与取消规则评审",
    ], 15.0, NAVY, ORANGE, 8)
    add_box(slide, 0.65, 6.25, 12.0, 0.6, NAVY)
    add_text(slide, 0.9, 6.36, 11.5, 0.4, "请老师和同学批评指正　·　同城即时配送智能派单系统　·　2026-12-28", 16, WHITE, True, PP_ALIGN.CENTER)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    prs.save(OUT)
    print("saved", OUT, "slides", len(prs.slides))


if __name__ == "__main__":
    build()
