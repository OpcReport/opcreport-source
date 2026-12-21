# OPC Report 项目长期备忘

## 项目状态（2026-10-16 重建）

- 工作区 F:\电脑文件\opcreport-blog：repo/ = 线上 gh-pages 镜像；site/ = 重建的 Hexo 8.1.2 工程；source/_posts = 反提取的 796 篇文章 md
- 线上 opcreport.cn 真身：OpcReport/OpcReport.github.io 的 gh-pages 分支；域名+AdSense 验证文件不动
- 废弃勿用：GeekQin 账号下的旧 opcreport 仓库、GeekQin.github.io /opcreport/ 路径
- 构建命令（node 直调，勿 npx；需 dangerouslyDisableSandbox）：
  `cd site && node_modules/hexo/bin/hexo generate`（node: C:\Users\77569\.workbuddy\binaries\node\versions\22.23.4-6\node.exe，22.22.2-6 已卸载）
- hexo clean 会卡死 → PowerShell 手动删 site/public + site/db.json

## 部署（2026-10-16 已闭环）
- 部署命令：`bash tools/deploy.sh`（沙箱外运行）。浅克隆 gh-pages → robocopy /MIR 同步 → 增量提交推送。
- PAT 在根目录 `.github-token`（OpcReport 账号），严禁提交/输出。
- Git Bash 无 rsync；robocopy 需 cygpath -w 转路径 + MSYS2_ARG_CONV_EXCL="*" 防开关被转义，退出码 0-7 算成功。
- 定时任务：每 4 小时一次（日 4 篇封顶），生成→构建→deploy.sh。
- 本地预览：Python http.server 4173 伺服 site/public/。

## 必守规范

- **md date 必须无时区格式 `YYYY-MM-DD HH:MM:SS`**（hexo-front-matter 对 ISO 偏移解析 -16h bug）
- 文章命名 opc-report-YYYY-MM-DD-HHMM.md（HHMM 北京时间）， permalink :title/ 平铺
- front matter：title / date / description（英文 ≤200 字符）/ categories / tags / hook（可选，一句话 emoji 副钩子，英文 ≤20 词，渲染在 H1 下 article-hook 样式行；2026-12-18 起新文章建议带上，存量 800 篇不补）
- **Unicorner 对标（2026-12-18）**：竞对 unicorner.news = beehiiv 生态三支柱（Read/Connect/Invest），验证 Newsletter 路线。已落地：①footer 信任栏（"As tracked on Tracxn" 纯文字，无第三方 logo，AdSense 审核安全）；②文章副钩子（post.ejs post.hook 可选字段）。待办：秦总注册企业邮箱后认领 Tracxn 词条（需企业邮箱，秦总线下操作）；Newsletter 产品化命名 "The OPC Weekly"（Beehiiv 计划复用周四 10:33 周报流程）。审核期边界：只动展示层一行文字，不碰广告代码/ads.txt/SEO 字段/大改版。
- **办刊初衷（2026-11-23 秦总定调，最高优先级）**：本站服务"想入局一人公司的个人与小团队"，卖的是"我也能这么干"的复刻路径，不是行业陈述。个人/小投入案例（具名、有收入数字、有渠道投入时间线）是主体，每篇至少 2-3 个；融资/大厂新闻最多 2 条且必须翻译成"对一人公司意味着什么"，纯资本动态陈述禁止。
- 内容结构（2026-11-23 改版）：This Week's Playbook（案例库）/ How to Copy This（核心：复刻步骤清单+本周第一步）/ Micro-Opportunities（3-5个可切入需求点）/ Signals Worth Knowing（≤2条，各带 What it means for you）/ Quick Data Reference，英文 ~1500 词，具名来源+具体数字
- **"小而美"标准（2026-11-23 秦总定调）**：最佳素材区间 = 总投入 ≤ $300（约¥2000）、月收益 ≥ $2,800（约¥20,000）、一人可做可持续；略超但投入产出比优的可收（须写实际数字）；天价融资/巨额估值一律不作为主体素材。
- **每日保底一篇"复刻型"报告（tags 含 Copy-This）**：结构 = Blueprint / Tool Stack（按环节分组表+为什么选它+成本）/ 0 to 1 Steps（5问自诊+30天冲刺时间线+本周第一步）/ Micro-Opportunities / Signals / Quick Data。**格式范本 = site/source/_posts/opc-report-2026-06-28-2200.md（6-7月老报告风格，写前必读对齐）**。其余篇可为案例集型/机会清单/信号速览，个人案例配比对所有篇生效。
- 标题优先"可复制动作+具体数字"，复刻型突出投入→产出数字对（Under $300 to $2,800 a Month 式），搜索意图词前置；融资额不做主标题
- 部署 = hexo generate → public/ 推 gh-pages → GitHub Pages 自动发布；域名/AdSense/验证文件一律不动
- GA4: G-92GE48C3Y0；捐赠卡 USDT TRC20 TSA1q55N3UZhztmFybchZXnNouqQSTcshp
- **访问计数器架构（2026-12-16 重构）**：显示值 = 不蒜子实时值 + BSZ_BASE（迁移域名时冻结的 github.io 基数 5737/5271，主题配置 busuanzi.pv_base/uv_base）。浏览器端不蒜子常被拦截/502，旧兜底只显示冻结基数显得"写死"。现改为三层：①脚本本地化 site/themes/opc/source/js/busuanzi.pure.mini.js；②site/scripts/bsz-snapshot.js 每次构建查不蒜子 API（带 Referer opcreport.cn，重试1次）→ 路由 /bsz-snapshot.json（含缓存 site/var/bsz-snapshot.json，API 全挂时手动播种）；③footer 兜底 8s 后同源 fetch 该 json 显示快照（60s 后再试一次不蒜子）。注意：hexo 8 只 awaited 过滤器名是 before_generate（generateBefore 仅事件）；增量构建不重渲染旧页面，所以兜底值不能烤进 HTML，必须走独立 json 路由。
- **SEO noindex 设计（2026-12-16 秦总问询后确认）**：tag 详情页 /tags/<slug>/ 有意 noindex,follow（薄内容保护抓取预算，head.ejs is_tag() 判断）；/tags/ 索引枢纽页是自定义 tags-index 生成器、is_tag()=false，**可收录且在 sitemap 里**。GSC"被noindex标记排除"桶里全是 tag 详情页 = 预期行为，不是故障；文章页/首页/归档均为 index,follow。

## SEO 现状与策略（2026-10-16）

- GSC: 490 未索引（"已发现-尚未编入索引"）/ 315 已索引；原因 = 高频同质化（8月峰值日 25 篇）+ 9-28 断更 + 归档薄页稀释抓取预算
- 策略：≤4 篇/天（09/13/17/21 点自动化）、每篇有增量信息、重点文章 GSC 手动提交；断更恢复后索引会逐步回升

## 变现约束（2026-10-19 秦总明确）
- 付费专家（AI代码安全审查师）只在 WorkBuddy 生态内卖，收款走微信支付；微信付费版无独立主页。国际访客没有微信/支付宝，博客英文流量**无法**直接转化到 WorkBuddy 专家。
- 国际流量变现路线：AdSense（Google 自己收款）+ 联盟返佣（全球结算）+ 后期 Gumroad/LemonSqueezy 卖数字产品；国内流量才走 WorkBuddy 专家。
- 博客上挂自家产品推广卡不影响 AdSense（自有产品宣传≠广告位），但要标注清楚、别和广告位混排。

## 源码仓（2026-10-17 闭环）
- Hexo 源码在 OpcReport/opcreport-source（GitHub，main 分支，重建版非原始源码）。deploy.sh 每次部署后自动同步源码提交。
- 本地根目录即 git 仓；.gitignore 严排 .github-token，/source/ 锚定根目录防误伤 site/source/。
- README.md 记录了重建来源与构建注意事项。

## 变现进行时（2026-12-16 起，秦总线下操作为主）

- **AdSense 申请（进行中）**：家人 Google 账号注册（秦总银行卡冻结，收款链=对方身份证拼音+借记卡+地址，整链一致），ca-pub **pub-7539030953824295** 已埋全站 head.ejs + ads.txt 已上线（2026-12-16 部署验证 ✓），privacy 页自带完整 AdSense/Cookie 条款无需改。**待秦总点 Verify → Request review（审核 3-14 天）**。税务 W-8BEN 在审核通过后 Payments → Tax info 填（国籍 China + 中美协定）。审核期间勿大改版、勿加新广告代码。
- **联盟返佣（待秦总注册）**：无返佣计划勿动链接的是 Claude/OpenAI/Cursor/Supabase。有计划的：Beehiiv 30%×12mo、Notion（PartnerStack 首年50%）、ElevenLabs 25%、Framer/Webflow、DigitalOcean。聚合平台先注册 PartnerStack。拿到链接后我做：链接映射表（工具→联盟URL）+ 每篇文末披露行（FTC 合规）+ 自动生成文章查表替换。**上线时机 = AdSense 审核出结果后统一替换**。
- 后续队列：①AdSense 通过 → 配自动广告格式 + EU Consent（Privacy & messaging）+ 银行收款；②Newsletter（Beehiiv）；③Gumroad 数字产品（《30 天冲刺工作簿》类）。

## 待办

- 【秦总】AdSense 后台点 Verify → Request review（家人账号操作，审核 3-14 天）
- 【秦总】注册 PartnerStack + Beehiiv 联盟计划，拿链接发我
- 【我】拿到联盟链接后：建映射表 + 披露模板 + 自动替换，等 AdSense 结果出来统一上线
- 【我】AdSense 通过后：自动广告格式、EU Consent、指导填 W-8BEN + 银行收款（对方借记卡）
- 【中期】Newsletter（Beehiiv）→ Gumroad 数字产品
- 【飞书推送恢复（2026-12-21 启动）】旧 webhook 随坏盘/旧平台丢失，备份（ai-agent-backup agents/opcreport交接.md、wechat/发布记录.md）中未留档，需重建。待秦总在目标群添加"自定义机器人"拿 webhook URL（建议加签名密钥）→ 存根目录 .feishu-webhook（gitignore 排除，同 .github-token 管理）→ 接入每 4 小时自动化（部署后推 标题+链接+摘要）与周四 10:33 周报。市场无飞书/Lark connector（2026-12-21 已查），走群机器人 webhook 最简。
- 等 OpcReport 账号 GitHub token → 配置部署闭环【已完成 2026-10-16】
