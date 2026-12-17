# 风过川西 · 山光版

一段约三分钟的沉浸式 3D 自驾旅程。沿着新都桥的秋日河谷穿过塔公草原，在雅拉雪山前看日照金山。远景由 AI 生成，地形和里程经过艺术化压缩，仅供体验，不能用于导航。

## 驾驶

进入页面后，选择「亲自驾驶」或「自动巡游」。拖动画面可以环顾四周，双击回正。点击左上角地图可选择路段。手机可使用屏幕上的油门、刹车和方向键。

| 按键 | 动作 |
| --- | --- |
| ↑ ↓ ← → 或 W S A D | 加速、刹车、左转、右转 |
| 空格 | 暂停或继续 |
| C | 切换视角 |
| P | 自动巡游或接管驾驶 |
| X | 拍照并预览明信片 |
| M / F | 声音 / 全屏 |

## 网页

使用支持 WebGL 的现代浏览器打开站点。全部脚本和贴图随站点提供，无需构建。可用 GitHub Pages 从仓库根目录发布，也可在根目录运行 `python3 -m http.server 8000` 后访问 [本地页面](http://localhost:8000/)。

## 素材

- [Three.js](https://threejs.org/) r160，按 [MIT 许可](./THREE-LICENSE.txt) 使用。
- [Poly Haven](https://polyhaven.com/license) 的 CC0 纹理包括 [Asphalt 02](https://polyhaven.com/a/asphalt_02)、[Gravel](https://polyhaven.com/a/gravel)、[Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) 和 [Withered Grass](https://polyhaven.com/a/withered_grass)。
- 远山、云层和霞光使用 AI 生成的全景素材。公路和近景实时渲染，环境音和音乐由浏览器合成。
