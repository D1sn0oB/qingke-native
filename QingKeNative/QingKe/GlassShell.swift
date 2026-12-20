import SwiftUI

struct GlassShell: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        ZStack {
            ClassroomWebView(model: model)
                .ignoresSafeArea()

            if !model.webReady {
                LaunchOverlay()
                    .transition(.opacity)
            }

            if model.webReady && !model.state.dialogOpen {
                if model.state.running {
                    RunningOverlay()
                        .transition(.opacity)
                } else {
                    PreClassOverlay()
                        .transition(.opacity)
                }
            }
        }
        .animation(.easeOut(duration: 0.18), value: model.state.dialogOpen)
        .animation(.easeIn(duration: 0.2), value: model.webReady)
        .onReceive(Timer.publish(every: 0.3, on: .main, in: .common).autoconnect()) { _ in
            model.tickQuiet()
        }
    }
}

// MARK: - 启动 / 载入层

private struct LaunchOverlay: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        ZStack {
            Rectangle().fill(Color(red: 0.11, green: 0.14, blue: 0.15))
                .ignoresSafeArea()

            VStack(spacing: 18) {
                if model.webError.isEmpty {
                    ProgressView()
                        .progressViewStyle(.circular)
                        .controlSize(.large)
                        .tint(.white)
                    Text("正在载入课堂…")
                        .font(.title3)
                        .foregroundStyle(.white.opacity(0.85))
                    Text("首次载入会同步离线词典，约需十几秒。")
                        .font(.footnote)
                        .foregroundStyle(.white.opacity(0.4))
                } else {
                    Image(systemName: "exclamationmark.triangle")
                        .font(.system(size: 40))
                        .foregroundStyle(.yellow)
                    Text("课堂没载进来").font(.title3).foregroundStyle(.white)
                    Text(model.webError)
                        .font(.footnote)
                        .foregroundStyle(.white.opacity(0.6))
                        .multilineTextAlignment(.center)
                    Button {
                        model.reloadWeb()
                    } label: {
                        Label("重新载入", systemImage: "arrow.clockwise")
                            .padding(.vertical, 8).padding(.horizontal, 18)
                    }
                    .buttonStyle(.glass)
                }
            }
            .padding(.horizontal, 40)
        }
    }
}

// MARK: - 课前：顶栏 + 中央控件

private struct PreClassOverlay: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        ZStack {
            VStack(spacing: 0) {
                TopBar()
                    .padding(.top, 12)
                    .padding(.horizontal, 22)
                Spacer()
                PreClassControls()
                    .padding(.horizontal, 20)
                    .padding(.bottom, 20)
            }

            // 课前右下角：音乐 / 环境 两个圆形玻璃按钮
            VStack {
                Spacer()
                HStack(spacing: 14) {
                    Spacer()
                    roundButton("music.note", label: "音乐") { model.openMusic() }
                    roundButton("sun.max", label: "环境") { model.openEnvironment() }
                }
                .padding(.trailing, 24)
                .padding(.bottom, 22)
            }
        }
    }

    private func roundButton(_ system: String, label: String, action: @escaping () -> Void) -> some View {
        Button {
            model.touch()
            action()
        } label: {
            Image(systemName: system)
                .font(.system(size: 21, weight: .medium))
                .frame(width: 54, height: 54)
                .contentShape(Circle())
        }
        .buttonStyle(.glass)
        .accessibilityLabel(label)
    }
}

private struct TopBar: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        HStack(spacing: 10) {
            Label("晴课", systemImage: "sparkles")
                .font(.title3.weight(.semibold))
                .foregroundStyle(.white)

            Spacer()

            glassIcon("chart.bar.xaxis") { model.openRecords() }
            glassIcon("shield") { model.openShield() }
            glassIcon("sparkles") { model.openTutorSettings() }
        }
    }

    private func glassIcon(_ system: String, _ action: @escaping () -> Void) -> some View {
        Button {
            model.touch()
            action()
        } label: {
            Image(systemName: system)
                .font(.system(size: 18, weight: .medium))
                .frame(width: 44, height: 44)
                .contentShape(Circle())
        }
        .buttonStyle(.glass)
    }
}

private struct PreClassControls: View {
    @EnvironmentObject private var model: AppModel
    @Namespace private var timeNS

    private let options = [25, 40, 45, 60, 0]

    /// 选中态完全由实际时长推导，避免“45 分”却高亮“40 分”。
    private var selectedIndex: Int {
        [25, 40, 45, 60].firstIndex(of: model.state.minutes) ?? 4
    }

    var body: some View {
        VStack(spacing: 14) {
            // 中间的时间：固定宽度，数字居中，四周留出充足空间
            Text("\(model.state.minutes):00")
                .font(.system(size: 58, weight: .thin, design: .rounded))
                .monospacedDigit()
                .foregroundStyle(.white)
                .frame(width: 248, height: 96)
                .glassEffect(Glass.regular, in: RoundedRectangle(cornerRadius: 32, style: .continuous))

            Text(model.state.name)
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(.white)
                .padding(.horizontal, 22)
                .padding(.vertical, 8)
                .glassEffect(Glass.regular, in: Capsule())

            Text(model.state.place == "classroom"
                 ? "\(model.state.date) · 第 \(model.state.seat) 座"
                 : "\(model.state.date) · \(model.state.placeName)")
                .font(.footnote)
                .foregroundStyle(.white.opacity(0.75))
                .padding(.top, 2)

            // 每个时长都是独立的系统玻璃胶囊；选中项由 tint 区分并带形变
            GlassEffectContainer(spacing: 8) {
                HStack(spacing: 8) {
                    ForEach(options.indices, id: \.self) { i in
                        Button {
                            model.touch()
                            if i < 4 { model.setTime(options[i]) } else { model.customCourse() }
                        } label: {
                            Text(options[i] == 0 ? "自定义" : "\(options[i]) 分")
                                .font(.system(size: 15, weight: .semibold))
                                .foregroundStyle(.white)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 13)
                                .contentShape(Capsule())
                        }
                        .buttonStyle(.plain)
                        .glassEffect(glass(for: i), in: Capsule())
                        .glassEffectID(i, in: timeNS)
                    }
                }
            }
            .frame(width: 470)
            .padding(.top, 6)
            .animation(.spring(duration: 0.38, bounce: 0.2), value: selectedIndex)

            HStack(spacing: 12) {
                Button {
                    model.touch()
                    model.openSeats()
                } label: {
                    Label("选座", systemImage: "square.grid.2x2")
                        .font(.system(size: 15, weight: .medium))
                        .foregroundStyle(.white)
                        .padding(.vertical, 12)
                        .padding(.horizontal, 20)
                }
                .buttonStyle(.glass)

                Button {
                    model.touch()
                    model.start()
                } label: {
                    Label("入座上课", systemImage: "play.fill")
                        .font(.system(size: 17, weight: .semibold))
                        .foregroundStyle(.white)
                        .padding(.vertical, 14)
                        .padding(.horizontal, 32)
                }
                .buttonStyle(.glassProminent)
            }
            .padding(.top, 4)
        }
    }

    private func glass(for index: Int) -> Glass {
        if index == selectedIndex {
            return Glass.regular.tint(Color.white.opacity(0.24)).interactive()
        }
        return Glass.regular.interactive()
    }
}

// MARK: - 专注中：时间居中，工具栏/暂停/下课底部，5 秒后收起到右上角

private struct RunningOverlay: View {
    @EnvironmentObject private var model: AppModel
    @Namespace private var toolsNS
    @State private var activeTool = -1

    private let tools: [(name: String, system: String)] = [
        ("音乐", "music.note"),
        ("计算器", "plus.forwardslash.minus"),
        ("查单词", "text.book.closed"),
        ("笔记", "doc.text"),
        ("晴师", "sparkles")
    ]

    var body: some View {
        GeometryReader { geo in
            let compact = model.controlsHidden
            let w = geo.size.width
            let h = geo.size.height

            ZStack {
                // 时间：触摸时在屏幕正中；闲下来缩小并移到右上角
                RunningTime(seconds: model.state.remainingSec, compact: compact)
                    .position(x: compact ? w - 76 : w / 2,
                              y: compact ? 46 : h / 2)
                    .animation(.spring(duration: 0.55, bounce: 0.12), value: compact)

                if !compact {
                    VStack(spacing: 12) {
                        Spacer()
                        sessionButtons
                        toolRow
                    }
                    .padding(.bottom, 22)
                    .transition(.opacity.combined(with: .move(edge: .bottom)))
                }
            }
            .frame(width: w, height: h)
            .animation(.easeInOut(duration: 0.28), value: compact)
        }
        .ignoresSafeArea()
        .onChange(of: model.state.dialogOpen) { _, open in
            if !open { activeTool = -1 }
        }
    }

    private var sessionButtons: some View {
        HStack(spacing: 12) {
            if model.state.paused {
                Button {
                    model.touch()
                    model.resume()
                } label: {
                    Label("继续", systemImage: "play.fill")
                        .font(.system(size: 15, weight: .medium))
                        .padding(.vertical, 10)
                        .padding(.horizontal, 20)
                }
                .buttonStyle(.glassProminent)
            } else {
                Button {
                    model.touch()
                    model.pause()
                } label: {
                    Label("暂停", systemImage: "pause.fill")
                        .font(.system(size: 15, weight: .medium))
                        .padding(.vertical, 10)
                        .padding(.horizontal, 20)
                }
                .buttonStyle(.glass)
            }

            Button {
                model.touch()
                model.end()
            } label: {
                Label("下课", systemImage: "rectangle.portrait.and.arrow.right")
                    .font(.system(size: 15, weight: .medium))
                    .padding(.vertical, 10)
                    .padding(.horizontal, 20)
            }
            .buttonStyle(.glass)
        }
    }

    private var toolRow: some View {
        GlassEffectContainer(spacing: 10) {
            HStack(spacing: 10) {
                ForEach(tools.indices, id: \.self) { i in
                    let tool = tools[i]
                    Button {
                        activeTool = i
                        model.touch()
                        model.openTool(i)
                    } label: {
                        VStack(spacing: 3) {
                            Image(systemName: tool.system)
                                .font(.system(size: 21, weight: .medium))
                            Text(tool.name)
                                .font(.system(size: 12, weight: .medium))
                        }
                        .foregroundStyle(.white)
                        .frame(width: 66, height: 58)
                        .contentShape(Capsule())
                    }
                    .buttonStyle(.plain)
                    .glassEffect(toolGlass(for: i), in: Capsule())
                    .glassEffectID(i, in: toolsNS)
                }
            }
        }
        .frame(height: 58)
    }

    private func toolGlass(for index: Int) -> Glass {
        if index == activeTool {
            return Glass.regular.tint(Color.white.opacity(0.26)).interactive()
        }
        return Glass.regular.interactive()
    }
}

private struct RunningTime: View {
    let seconds: Int
    let compact: Bool

    var body: some View {
        Text(String(format: "%02d:%02d", seconds / 60, seconds % 60))
            .font(.system(size: 86, weight: .thin, design: .rounded))
            .monospacedDigit()
            .foregroundStyle(.white)
            .frame(width: 246, height: 110)
            .glassEffect(Glass.regular, in: RoundedRectangle(cornerRadius: 36, style: .continuous))
            .scaleEffect(compact ? 0.44 : 1)
    }
}
