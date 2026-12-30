---
title: KiCad 自带热仿真吗？从 KiCad PCB 到 CalculiX 3D 热成像图的 4 步全链路拆解
date: 2026-12-31
category: PCB热设计
tags:
  - KiCad
  - CalculiX
  - PrePoMax
  - 热仿真流程
  - 开源工具链
summary: 厘清 KiCad/Altium 等 EDA 软件与专业热仿真求解器的职责分工，完整复盘从 KiCad 10 PCB 到 Python 前处理、CalculiX 2.22 3D 有限元求解、再到 PrePoMax/Matplotlib 热图渲染的 4 步真实工程链路。
---

# KiCad 自带热仿真吗？从 KiCad PCB 到 CalculiX 3D 热成像图的 4 步全链路拆解

> **原始问题**：这几张 PCB 热成像图是怎么做出来的？里面的硬件参数是怎么给进去的？是 KiCad 自带的功能吗？

---

## 一、先说结论：不是 KiCad 自带的

**KiCad 10（以及商业软件 Altium Designer、Cadence Allegro）都属于 EDA 画板工具**，核心职责是原理图设计、PCB 布局布线、DRC 规则检查和导出 3D 结构模型，**本身不自带 3D 热仿真求解器**。

实际电子研发中遵循的是清晰的工具链分工：

```text
EDA 画板工具 (KiCad / Altium / Allegro)
    ↓ 导出板框、器件位置、铜皮分布、过孔、3D STEP 模型
前处理建模 & 填热参数 (FloEDA / Icepak / PrePoMax / Python脚本)
    ↓ 划分 3D 网格 + 填入功耗 P、材料 k、对流 h、辐射 ε
物理求解器 (FloTHERM / Icepak / CalculiX ccx.exe)
    ↓ 联立求解三维传热方程，输出节点温度场
后处理可视化 (FloVIZ / CFD-Post / PrePoMax / Matplotlib)
    ↓ 渲染 3D 彩色云图、截面曲线与 2D 红外对比图
```

---

## 二、本次开源 3D 热成像图的 4 步真实链路拆解

在 `80 × 60 mm` 2 层 12V 工业电源与功率驱动板案例（v1 初版 vs v2 热优化版）中，4 张热成像图是通过本机全开源免费工具链按以下 4 步真算出来的：

### 第 1 步：KiCad 10 提供“PCB 几何与铜皮骨架”

![KiCad 10 实际绘制的 v1 初版与 v2 热优化版 3D 渲染对比](/images/pcb-v1-v2-renders.png)

- **输入文件**：`ThermalDemo_v1_Baseline.kicad_pcb`（1 oz、热源扎堆、无铺铜无热过孔）与 `ThermalDemo_v2_Optimized.kicad_pcb`（2 oz、分区隔离、镜像散热孤岛 + 34 颗热过孔）。
- **KiCad 贡献的数据**：精确板框尺寸（`80 × 60 × 1.6 mm`）、20 颗器件实际坐标、铜厚（`35 µm` vs `70 µm`）、顶底层所有铜皮/宽走线坐标，以及 55 颗过孔的坐标与钻孔径（`0.35 mm`）。

### 第 2 步：Python 前处理脚本做“EDA → 有限元网格转换 + 注入硬件参数”

脚本充当类似商业软件 `FloEDA` 接口的角色，把 KiCad 数据和两份物理参数组装成标准有限元输入文件（`.inp`）：

1. **硬件功耗与热阻参数（`board_thermal_spec.json`）**：
   - **各热源功耗 $P$**：按电路实际工况手算填入（例如 `U1` 12V→5V @ 0.25A = `1.75 W`、`Q1` MOSFET 损耗 = `1.80 W`、`R3` 2.4A 过 0.2Ω = `1.15 W`、`U2` 功放 = `0.55 W`、`D2` 续流二极管 = `0.35 W`），换算为对应 3D 器件方块的体积热源 `*DFLUX`（单位 `W/m³`）。
   - **封装内部热阻 $\theta_{JC}$ 与极限温度**：查对应芯片官方 Datasheet（如 `AMS1117` `15°C/W`、`AOD4184` `2.5°C/W`、`OPA551U` `22°C/W`）。
2. **材料导热率与边界条件（写入 `.inp` 求解脚本）**：
   - **各向异性材料导热率 $k$**：FR-4 介质平面 `0.35` / 纵向 `0.30 W/(m·K)`；1 oz / 2 oz 铜皮按等效表层折算保持面导热率严格一致；`0.35 mm` 钻孔 + `25 µm` 镀铜热过孔按铜筒截面积折算等效纵向导热 `10.9 W/(m·K)`；铝散热片 `200 W/(m·K)`。
   - **对流（`*FILM`）与辐射（`*RADIATE`）**：环境温度 `45°C / 55°C`；水平板自然对流系数（顶面 `10.5` / 底面 `5.5 W/(m²·K)`）或 `1.5 m/s` 强迫风冷（`22 W/(m²·K)`）；表面发射率 $\varepsilon = 0.85$。

### 第 3 步：CalculiX 2.22 (`ccx.exe`) 求解三维物理方程

- 直接调用本机 **FreeCAD 1.1 自带的工业级开源有限元求解器 `ccx.exe`**。
- 对约 `25,200` 个 3D 节点 / `19,600` 个 `C3D8` 六面体单元，联立求解三维各向异性导热 + 表面对流 + 非线性斯蒂芬-玻尔兹曼热辐射稳态方程。
- 每个工况耗时约 **3 秒**，输出标准结果文件 `.frd`（PrePoMax 可直接打开）与 `.vtk`（FreeCAD / ParaView 可直接打开）。

### 第 4 步：两种方式渲染出“热成像图”

![CalculiX 2.22 3D 有限元求解的四工况 PCB 温度云图对比](/images/pcb-thermal-maps-4cases.png)

- **3D 交互查看**：在 **PrePoMax** 中直接打开 `.frd` 文件，可自由 3D 旋转、剖切和探针测温。
- **2D 报告对比图**：用 Python `Matplotlib` 读取 CalculiX 解出的顶底层节点温度矩阵，叠加红外热像配色（`inferno`）、等温线与器件轮廓框，实现 4 个迭代工况（初版 → 铺铜热过孔优化 → 加铝散热片 → 强迫风冷 55°C）的直观横向对比。

---

## 三、如果不写代码，在图形界面软件里怎么手动做？

底层逻辑完全一样，只是把“第 2 步脚本写参数”换成**在 GUI 界面里鼠标点选填入**：

| 软件方案 | 操作流程 | 适用场景 |
| --- | --- | --- |
| **Ansys Icepak / FloTHERM** | 导入 KiCad 导出的 `.step` 或 ODB++（含铜皮） → 鼠标选中每个芯片输入功耗 `W` → 设置 PCB 铜厚与机箱风扇 → `Mesh` → `Solve` → 直接查看 3D 温度场与风道流线 | 整机机箱风道、强迫风冷 CFD、大厂工业级验证（学生可用免费的 *Ansys Electronics Desktop Student*） |
| **PrePoMax / FreeCAD FEM** | 导入 KiCad 导出的 `.step` 3D 模型 → 在左侧树分配材料（FR-4 / 铝）→ 选中芯片体施加热源 → 选中板面施加对流系数 `h` → 点击 `Run` 调用内置 CalculiX 出 3D 云图 | 免费开源、免授权，适合单板与散热片结构级热分析 |

::: tip 为什么这里用脚本把 KiCad 和 CalculiX 串起来？
如果在纯 GUI 界面里手动给 55 颗热过孔和不规则铜皮逐个赋材料，工作量非常大。通过脚本自动解析 `.kicad_pcb` 直接生成标准 `.inp`，既保留了真实的铜皮与热过孔分布，又能几秒钟快速迭代对比多个方案。
:::
