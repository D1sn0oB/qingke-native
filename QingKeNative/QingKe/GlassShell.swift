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

            VStack {
                if model.webReady && !model.state.running && !model.state.dialogOpen {
                    TopBar()
                        .padding(.top, 10)
                }
                Spacer()
                if model.webReady && !model.state.dialogOpen {
                    if model.state.running {
                        RunningControls()
                            .opacity(model.controlsHidden ? 0 : 1)
                            .allowsHitTesting(!model.controlsHidden)
                            .animation(.easeInOut(duration: 0.3), value: model.controlsHidden)
                    } else {
                        PreClassControls()
                    }
                }
            }
            .padding(.horizontal, 20)
            .padding(.bottom, model.state.running ? 24 : 18)
        }
        .animation(.spring(duration: 0.34), value: model.state.dialogOpen)
        .animation(.spring(duration: 0.34), value: model.state.running)
        .animation(.easeIn(duration: 0.2), value: model.webReady)
        .onReceive(Timer.publish(every: 0.5, on: .main, in: .common).autoconnect()) { _ in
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

// MARK: - Top bar（仅专注前显示）

private struct TopBar: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        HStack(spacing: 10) {
            HStack(spacing: 8) {
                Label("晴课", systemImage: "sparkles")
                    .font(.title3.weight(.semibold))
                Button {
                    model.touch()
                    model.openSeats()
                } label: {
                    Text(model.state.seatName + " · 选座")
                        .font(.subheadline)
                        .foregroundStyle(.white.opacity(0.78))
                }
                .buttonStyle(.plain)
            }
            .frame(width: 190, alignment: .leading)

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

// MARK: - Pre-class

private struct PreClassControls: View {
    @EnvironmentObject private var model: AppModel
    @Namespace private var timeNS

    private let options = [25, 40, 45, 60, 0]

    /// 当前选中时长由网页状态决定，避免“45 分”却高亮“40 分”。
    private var selectedIndex: Int {
        [25, 40, 45, 60].firstIndex(of: model.state.minutes) ?? 4
    }

    var body: some View {
        VStack(spacing: 16) {
            VStack(spacing: 6) {
                Text("\(model.state.minutes):00")
                    .font(.system(size: 56, weight: .thin, design: .rounded))
                    .monospacedDigit()
                    .contentTransition(.numericText())
                    .glassEffect(Glass.regular, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
                    .padding(.vertical, 6)
                    .padding(.horizontal, 18)

                Text(model.state.name)
                    .font(.headline)
                    .foregroundStyle(.white)
                    .glassEffect(Glass.regular, in: Capsule())
                    .padding(.horizontal, 14)

                HStack(spacing: 8) {
                    Text(model.state.date)
                    Text("·")
                    Text("第 \(model.state.seat) 座")
                }
                .font(.footnote)
                .foregroundStyle(.white.opacity(0.72))
            }

            // 每个时长都是独立的系统玻璃胶囊，选中项由 tint 区分并带形变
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
                        .padding(.horizontal, 18)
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
                        .padding(.horizontal, 30)
                }
                .buttonStyle(.glassProminent)
            }
        }
    }

    private func glass(for index: Int) -> Glass {
        if index == selectedIndex {
            return Glass.regular.tint(Color.white.opacity(0.24)).interactive()
        }
        return Glass.regular.interactive()
    }
}

// MARK: - Running

private struct RunningControls: View {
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
        VStack(spacing: 14) {
            HStack(spacing: 10) {
                Text(timeText())
                    .font(.system(size: 30, weight: .thin, design: .rounded))
                    .monospacedDigit()
                    .glassEffect(Glass.regular, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                    .padding(.vertical, 4)
                    .padding(.horizontal, 16)

                if model.state.paused {
                    Button {
                        model.touch()
                        model.resume()
                    } label: {
                        Label("继续", systemImage: "play.fill")
                            .font(.system(size: 14, weight: .medium))
                            .padding(.vertical, 8)
                            .padding(.horizontal, 14)
                    }
                    .buttonStyle(.glassProminent)
                } else {
                    Button {
                        model.touch()
                        model.pause()
                    } label: {
                        Label("暂停", systemImage: "pause.fill")
                            .font(.system(size: 14, weight: .medium))
                            .padding(.vertical, 8)
                            .padding(.horizontal, 14)
                    }
                    .buttonStyle(.glass)
                }

                Button {
                    model.touch()
                    model.end()
                } label: {
                    Label("下课", systemImage: "rectangle.portrait.and.arrow.right")
                        .font(.system(size: 14, weight: .medium))
                        .padding(.vertical, 8)
                        .padding(.horizontal, 14)
                }
                .buttonStyle(.glass)
            }

            // 每个工具都是一块系统玻璃，点击有按压高光；选中项带 tint 并参与形变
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
                        .glassEffect(glass(for: i), in: Capsule())
                        .glassEffectID(i, in: toolsNS)
                    }
                }
            }
            .frame(height: 58)
        }
        .onChange(of: model.state.dialogOpen) { _, open in
            if !open { activeTool = -1 }
        }
    }

    private func glass(for index: Int) -> Glass {
        if index == activeTool {
            return Glass.regular.tint(Color.white.opacity(0.26)).interactive()
        }
        return Glass.regular.interactive()
    }

    private func timeText() -> String {
        let s = model.state.remainingSec
        return String(format: "%02d:%02d", s / 60, s % 60)
    }
}
