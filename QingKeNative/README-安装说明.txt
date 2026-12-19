晴课 原生液态玻璃外壳

这次不再手搓 CSS 玻璃，而是把交互层换成 SwiftUI 的系统 Liquid Glass API：
- .buttonStyle(.glass)
- .buttonStyle(.glassProminent)
- .glassEffect(Glass.regular, in: Capsule())
- GlassEffectContainer（让玻璃胶囊在选项之间流动）
WebView 只负责三维教室、光线、音乐、词典、AI 对话等底层内容。

【前提】
- 需要一台 Mac，并且安装 Xcode 27（或带 iOS 27 SDK 的 Xcode）。
- 没有 Mac/Xcode 时，本机（iSH Linux）无法编译 SwiftUI iOS 原生 App。

【一键构建】
1. 把整个 QingKeNative 文件夹拷到 Mac。
2. 在终端运行：
   cd QingKeNative
   sh build.sh
3. 生成 QingKe-native-unsigned.ipa（未签名）。
4. 把这个 IPA 用 E-Sign 导入，并选择 15011220787@163.com 的证书签名安装。

【在 Xcode 里手动打开】
1. 打开 QingKeNative.xcodeproj。
2. 选择 QingKe scheme，Signing & Capabilities 里填你的 Team。
3. 选 iPad 目标运行；或 Archive 后导出 .ipa 再交给 E-Sign。

【已知限制】
- 这套外壳用 iOS 26 的 Glass API，iPad 需 iOS 26+；你的 27 没问题。
- 原生玻璃层是 SwiftUI 控件；网页内的工具弹窗仍是旧样式，下一轮再迁。
- 系统级屏幕时间 / Family Controls 未包含在这个外壳里。
