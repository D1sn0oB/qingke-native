import SwiftUI

struct GlassShell: View {
    @EnvironmentObject private var model: AppModel
    @State private var selectedTimeIndex = 1

    var body: some View {
        ZStack {
            ClassroomWebView(model: model)
                .ignoresSafeArea()

            if !model.webReady {
                LaunchOverlay()
                    .transition(.opacity)
            }

            VStack {
                if model.webReady && !model.state.dialogOpen {
                    TopBar()
                        .padding(.top, 10)
                }
                Spacer()
                if model.webReady && !model.state.dialogOpen {
                    if model.state.running {
                        RunningControls()
                    } else {
                        PreClassControls(selectedTimeIndex: $selectedTimeIndex)
                    }
                }
            }
            .padding(.horizontal, 20)
            .padding(.bottom, model.state.running ? 24 : 18)
        }
        .animation(.spring(duration: 0.34), value: model.state.dialogOpen)
        .animation(.spring(duration: 0.34), value: model.state.running)
        .animation(.easeIn(duration: 0.2), value: model.webReady)
        .onChange(of: model.state.minutes) { _, minutes in
            selectedTimeIndex = [25, 40, 45, 60].firstIndex(of: minutes) ?? 4
        }
    }
}

// MARK: - 启动 / 载入层

private struct LaunchOverlay: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        ZStack {
            // 深色底遮住白屏，避免误以为卡死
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


// MARK: - Top bar

private struct TopBar: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        HStack(spacing: 10) {
            HStack(spacing: 8) {
                Label("晴课", systemImage: "sparkles")
                    .font(.title3.weight(.semibold))
                Text(model.state.seatName + " · 选座")
                    .font(.subheadline)
                    .foregroundStyle(.white.opacity(0.72))
            }
            .frame(width: 150, alignment: .leading)

            Spacer()

            glassIcon("chart.bar.xaxis") { model.openRecords() }
            glassIcon("shield") { model.openShield() }
            glassIcon("sparkles") { model.openTutorSettings() }
        }
    }

    private func glassIcon(_ system: String, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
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
    @Binding var selectedTimeIndex: Int

    private let options = [25, 40, 45, 60, 0]

    var body: some View {
        VStack(spacing: 18) {
            VStack(spacing: 6) {
                Text(timeText())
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
                .foregroundStyle(.white.opacity(0.68))
            }

            // 时长选择：单个玻璃胶囊在选项之间流动
            HStack(spacing: 0) {
                GlassEffectContainer(spacing: 6) {
                    ZStack(alignment: .topLeading) {
                        GeometryReader { geo in
                            let w = geo.size.width / CGFloat(options.count)
                            Capsule()
                                .fill(.white.opacity(0.16))
                                .frame(width: w - 8, height: 46)
                                .offset(x: CGFloat(selectedTimeIndex) * w + 4, y: 2)
                                .glassEffect(Glass.regular, in: Capsule())
                                .animation(.spring(duration: 0.38, bounce: 0.2), value: selectedTimeIndex)
                        }
                        HStack(spacing: 0) {
                            ForEach(options.indices, id: \.self) { i in
                                Button {
                                    if i < 4 { model.setTime(options[i]) } else { model.customCourse() }
                                } label: {
                                    Text(options[i] == 0 ? "自定义" : "\(options[i]) 分")
                                        .font(.system(size: 15, weight: .medium))
                                        .foregroundStyle(.white)
                                        .frame(maxWidth: .infinity)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
                .frame(height: 52)
            }
            .frame(width: 460)
            .background {
                RoundedRectangle(cornerRadius: 28, style: .continuous)
                    .fill(.ultraThinMaterial.opacity(0.35))
            }

            HStack(spacing: 12) {
                Button {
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

    private func timeText() -> String {
        if model.state.running {
            let s = model.state.remainingSec
            return String(format: "%02d:%02d", s / 60, s % 60)
        }
        return "\(model.state.minutes):00"
    }
}

// MARK: - Running

private struct RunningControls: View {
    @EnvironmentObject private var model: AppModel
    @State private var activeTool = -1

    private let tools: [Int: (name: String, system: String)] = [
        0: ("音乐", "music.note"),
        1: ("计算器", "plus.forwardslash.minus"),
        2: ("查单词", "text.badge.checkmark"),
        3: ("笔记", "doc.text"),
        4: ("晴师", "sparkles")
    ]

    var body: some View {
        VStack(spacing: 16) {
            HStack(spacing: 10) {
                Text(timeText())
                    .font(.system(size: 30, weight: .thin, design: .rounded))
                    .monospacedDigit()
                    .glassEffect(Glass.regular, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                    .padding(.vertical, 4)
                    .padding(.horizontal, 16)

                if model.state.paused {
                    Button {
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
                    model.end()
                } label: {
                    Label("下课", systemImage: "rectangle.portrait.and.arrow.right")
                        .font(.system(size: 14, weight: .medium))
                        .padding(.vertical, 8)
                        .padding(.horizontal, 14)
                    }
                .buttonStyle(.glass)
            }

            // 工具栏：一个玻璃胶囊跟着当前选中工具流动
            GlassEffectContainer(spacing: 6) {
                ZStack(alignment: .topLeading) {
                    if activeTool >= 0 {
                        let idx = Array(tools.keys).sorted().firstIndex(of: activeTool) ?? 0
                        GeometryReader { geo in
                            let w = geo.size.width / 5
                            Capsule()
                                .fill(.white.opacity(0.16))
                                .frame(width: w - 6, height: 60)
                                .offset(x: CGFloat(idx) * w + 3, y: 0)
                                .glassEffect(Glass.regular, in: Capsule())
                                .animation(.spring(duration: 0.38, bounce: 0.2), value: idx)
                        }
                    }
                    HStack(spacing: 0) {
                        ForEach(Array(tools.keys).sorted(), id: \.self) { i in
                            let tool = tools[i]!
                            Button {
                                activeTool = i
                                model.openTool(i)
                            } label: {
                                VStack(spacing: 2) {
                                    Image(systemName: tool.system)
                                        .font(.system(size: 22, weight: .medium))
                                    Text(tool.name)
                                        .font(.system(size: 13, weight: .medium))
                                }
                                .frame(width: 70, height: 60)
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
            }
            .frame(width: 460)
            .frame(height: 60)
        }
    }

    private func timeText() -> String {
        let s = model.state.remainingSec
        return String(format: "%02d:%02d", s / 60, s % 60)
    }
}
