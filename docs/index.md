---
layout: home

hero:
  name: "BINGERY111's Blog"
  text: 硬件工程与技术学习笔记
  tagline: 把抽象理论变成可复现的工程实践 —— PCB 热设计、仿真分析、嵌入式与软件开发记录
  actions:
    - theme: brand
      text: 浏览全部笔记
      link: /posts/
    - theme: alt
      text: GitHub 主页
      link: https://github.com/BINGERY111

features:
  - icon: 🌡️
    title: PCB 热设计与仿真实战
    details: 从 KiCad 原理图/PCB 到 CalculiX、PrePoMax、Ansys Icepak 的完整 3D 热分析笔记。
  - icon: 🛠️
    title: 工程避坑与实测方法
    details: 聚焦非标器件建模、手册参数虚标识别、红外/热电偶烤机实测等一线硬件经验。
  - icon: 📝
    title: 持续沉淀的个人知识库
    details: 所有问答与调试记录按主题归档，支持全局中文全文搜索、LaTeX 公式与暗色模式。
---

## 最新笔记

<PostList :limit="10" :show-filter="true" />
