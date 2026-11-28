<img src="assets/zhufeng-light.png" width="49%"> <img src="assets/zhufeng-dark.png" width="49%">

<img src="assets/xiaofeng-moods.png" width="100%">

# ▲ 珠峰主题 zhufeng-theme

给 Claude Code 换上一身「珠峰」皮肤。白天是**日照金山**，夜里是**星夜珠峰**。

## 有什么

| 位置 | 效果 |
| --- | --- |
| 桌面端 / 手机端 | 双模式配色：冰川蓝主色、香槟金点缀。动态背景：清晨峰顶东壁被第一缕阳光染金（日照金山），珠峰标志性的旗云从峰顶缓缓拖出，雾带在山谷间流动；夜里银河斜跨、星光闪烁、偶有流星 |
| 对话样式 | 标题用衬线体；你的消息是靛墨色气泡配香槟金细边；回复是雪色卡片，柔和投影 |
| 声音（可选） | 点标题栏喇叭开启：高原的风声，远处偶尔一声风铃；发送、完成时一声很轻的铃 |
| 终端状态栏 | 上下文用量 = 攀登海拔：`▲ 珠峰 ██████░░░░░░ 海拔 4,424m / 8848m · 大本营 EBC`，快到 8848 时提醒 `/compact` 下撤休整 |
| 等待提示 | 「攀登中」「架设路绳」「冲顶中」…… |

## 桌宠：珠小峰

珠峰学苑的雪豹伙伴（官方八款表情）住在桌面端对话区右下角，跟着你和 Claude 的节奏换表情：

| 时机 | 珠小峰 |
| --- | --- |
| 你发出消息 | 收到！→ 托腮思考 |
| Claude 查资料 | 捧书翻资料 |
| Claude 动手改东西 | 举拳加油 |
| 出错或被拒 | 歪头冒问号 |
| 回答完成 | 眨眼比耶「搞定！」 |
| 对话快满 | 插旗登顶，提醒 /compact |

终端里它会在底部状态栏说话。`/xiaofeng hide` 让它休息，`/xiaofeng show` 叫它回来。

## 安装到 DeepSeek Harness（DSH）

DSH 用的是原生版（仓库根目录的 `dsh/`），和 Claude Code 版是同一套画面：珠峰配色、雪山背景、右下角的珠小峰。

```
dsh plugin --profile web add github:soldier-zzr/zhufeng-themes
```

装完重启 DSH。也可以直接对 DSH 说「从 github:soldier-zzr/zhufeng-themes 安装插件」。

- 珠小峰可以拖到任何位置，位置会记住；点它会说一句话。
- 鼠标移上去右上角有 ×，让它去休息；右下角的 🐾 按钮叫它回来。
- 背景跟着 DSH 的浅色 / 深色设置自动切换。
- AI 思考时，底部的「深度求索中，用时 58秒」会换成「架设路绳 58秒」这样的登山用语，每 8 秒换一个。

## 安装到 Claude Code


在 Claude Code 里输入：

```
/plugin install zhufeng-theme --marketplace soldier-zzr/zhufeng-themes
```

新开一个会话即可生效。桌面端需要 Claude Code 2.1.325 或更新版本。

## 命令

| 命令 | 作用 |
| --- | --- |
| `/zhufeng on` | 开启主题 |
| `/zhufeng off` | 关闭主题，之后的会话也保持关闭 |
| `/zhufeng status` | 查看当前「海拔」 |
| `/xiaofeng show` / `hide` | 叫出 / 收起珠小峰 |

## 说明

背景是原创矢量画，不含任何照片或第三方素材。系统开启「减少动态效果」时背景静止显示。

MIT 许可，欢迎学员 fork 改成自己的颜色。
