import SwiftUI
import Security
import WebKit

@MainActor
final class AppModel: NSObject, ObservableObject, WKScriptMessageHandler, WKScriptMessageHandlerWithReply {

    struct NativeState {
        var name = "自习课"
        var minutes = 45
        var running = false
        var paused = false
        var lock = false
        var seat = 5
        var seatName = "B05"
        var remainingSec = 45 * 60
        var scene = 0
        var place = "classroom"
        var placeName = "教室"
        var tutorName = ""
        var date = ""
        var dialogOpen = false
        var dialogClass = ""
    }

    @Published var state = NativeState()
    @Published var webReady = false
    @Published var webError = ""
    @Published var webReloadCount = 0
    @Published var controlsHidden = false
    private var lastTouch = Date()

    weak var web: WKWebView?

    let pageURL: URL = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web") ?? Bundle.main.bundleURL

    // MARK: - commands to web

    func send(_ command: String, _ args: [String: Any] = [:]) {
        guard let web else { return }
        let json: String
        if args.isEmpty {
            json = "{}"
        } else {
            do {
                let data = try JSONSerialization.data(withJSONObject: args)
                json = String(decoding: data, as: UTF8.self)
            } catch { json = "{}" }
        }
        // 命令名必须以 JS 字符串形式传入，否则会被当成未定义变量
        let quoted = "'" + command.replacingOccurrences(of: "'", with: "\\'") + "'"
        web.evaluateJavaScript("window.qkNative?.command(\(quoted), \(json));", completionHandler: nil)
    }

    func start() { send("start") }
    func pause() { send("pause") }
    func resume() { send("resume") }
    func end() { send("end") }
    func setTime(_ value: Int) { send("time", [ "value": value ]) }
    func customCourse() { send("custom") }
    func openSeats() { send("seat") }
    func chooseSeat(_ index: Int) { send("chooseSeat", [ "index": index ]) }
    func openScene(_ index: Int) { send("scene", [ "index": index ]) }
    func openTool(_ index: Int) { send("tool", [ "index": index ]) }
    func openTutor() { send("tutor") }
    func openTutorSettings() { send("tutorSettings") }
    func openRecords() { send("records") }
    func openShield() { send("shield") }
    func openMusic() { send("music") }
    func openEnvironment() { send("environment") }

    /// 任何触摸都会唤醒课中控件并重新计时
    func touch() {
        lastTouch = Date()
        if controlsHidden { controlsHidden = false }
    }

    /// 专注中 5 秒无操作则自动收起
    func tickQuiet() {
        guard state.running, !state.dialogOpen else {
            if controlsHidden { controlsHidden = false }
            return
        }
        let hidden = Date().timeIntervalSince(lastTouch) > 5
        if hidden != controlsHidden { controlsHidden = hidden }
    }

    func reloadWeb() {
        webError = ""
        web?.reload()
        webReloadCount += 1
    }

    // MARK: - WKScriptMessageHandler

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "qk" else { return }
        handleStateMessage(message)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        if message.name == "teacher" {
            handleTeacherMessage(message, replyHandler: replyHandler)
        } else {
            replyHandler(nil, "未知的回复通道")
        }
    }

    private func handleStateMessage(_ message: WKScriptMessage) {
        guard let raw = message.body as? String,
              let data = raw.data(using: .utf8),
              let dict = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return }

        // 网页里的任意触摸（含拖动、弹窗滚动）都会发来 touch 信号，用于重置 5 秒自动收起计时
        if dict["touch"] != nil {
            touch()
            return
        }

        var s = state
        if let v = dict["name"] as? String { s.name = v }
        if let v = dict["minutes"] as? Int { s.minutes = v }
        if let v = dict["running"] as? Bool { s.running = v }
        if let v = dict["paused"] as? Bool { s.paused = v }
        if let v = dict["lock"] as? Bool { s.lock = v }
        if let v = dict["seat"] as? Int { s.seat = v }
        if let v = dict["seatName"] as? String { s.seatName = v }
        if let v = dict["remainingSec"] as? Int { s.remainingSec = v }
        if let v = dict["scene"] as? Int { s.scene = v }
        if let v = dict["place"] as? String { s.place = v }
        if let v = dict["placeName"] as? String { s.placeName = v }
        if let v = dict["tutorName"] as? String { s.tutorName = v }
        if let v = dict["date"] as? String { s.date = v }
        if let v = dict["dialogOpen"] as? Bool { s.dialogOpen = v }
        if let v = dict["dialogClass"] as? String { s.dialogClass = v }
        if s.running && !state.running { lastTouch = Date() }
        if !isSame(s, state) { state = s }
        if !webReady { webReady = true }
    }

    private func isSame(_ a: NativeState, _ b: NativeState) -> Bool {
        a.name == b.name && a.minutes == b.minutes && a.running == b.running &&
        a.paused == b.paused && a.lock == b.lock && a.seat == b.seat &&
        a.seatName == b.seatName && a.remainingSec == b.remainingSec &&
        a.scene == b.scene && a.place == b.place && a.placeName == b.placeName &&
        a.tutorName == b.tutorName && a.date == b.date && a.dialogOpen == b.dialogOpen &&
        a.dialogClass == b.dialogClass
    }

    // MARK: - AI teacher bridge

    private var activeTeacherTask: URLSessionTask?
    private var volatileKey: String?
    private var volatileURL: String?

    private func handleTeacherMessage(_ message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard let data = message.body as? [String: Any],
              let action = data["action"] as? String else { return }

        func resolve(_ value: Any?, _ error: String? = nil) { replyHandler(value, error) }
        func resolve(_ code: Int, _ body: String? = nil) {
            var dict: [String: Any] = [ "status": code ]
            if let body, !body.isEmpty { dict["text"] = body }
            resolve(dict, nil)
        }

        switch action {
        case "cancel":
            activeTeacherTask?.cancel()
            activeTeacherTask = nil
            resolve("ok")

        case "status":
            let endpoint = data["endpoint"] as? String ?? ""
            let key = (volatileURL == endpoint) ? volatileKey : readKeychain(endpoint)
            resolve(key?.isEmpty == false ? "ready" : "empty")

        case "save":
            guard let endpoint = data["endpoint"] as? String,
                  let key = data["key"] as? String else {
                resolve(nil, "请填写密钥")
                return
            }
            let remember = data["remember"] as? Bool ?? false
            if remember {
                if writeKeychain(endpoint, key) {
                    volatileURL = nil
                    volatileKey = nil
                    resolve("saved")
                } else {
                    resolve(nil, "无法写入本机钥匙串，请取消记住后再保存")
                }
            } else {
                _ = deleteKeychain(endpoint)
                volatileURL = endpoint
                volatileKey = key
                resolve("session")
            }

        case "erase":
            volatileKey = nil
            volatileURL = nil
            _ = deleteKeychain(data["endpoint"] as? String ?? "")
            resolve("ok")

        case "models":
            guard let endpoint = data["endpoint"] as? String,
                  endpoint.hasSuffix("/chat/completions") else {
                resolve(400, "需要有效的 Chat Completions 地址")
                return
            }
            let base = String(endpoint.dropLast("/chat/completions".count))
            guard let modelsURL = URL(string: base + "/models") else {
                resolve(0, "模型列表地址无效")
                return
            }
            var request = URLRequest(url: modelsURL)
            request.httpMethod = "GET"
            request.timeoutInterval = 15
            if let key = data["key"] as? String, !key.isEmpty {
                request.setValue("Bearer \(key)", forHTTPHeaderField: "Authorization")
            } else if let k = (volatileURL == endpoint) ? volatileKey : readKeychain(endpoint) {
                request.setValue("Bearer \(k)", forHTTPHeaderField: "Authorization")
            }

            activeTeacherTask = URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
                DispatchQueue.main.async {
                    guard let self else { return }
                    self.activeTeacherTask = nil
                    guard let http = response as? HTTPURLResponse else {
                        let text = (error as? URLError)?.code == .cancelled ? "已停止" : "无法连接模型列表服务"
                        replyHandler(nil, text)
                        return
                    }
                    let code = http.statusCode
                    let body = data.flatMap { String(data: $0, encoding: .utf8) } ?? ""
                    var dict: [String: Any] = [ "status": code ]
                    if !body.isEmpty { dict["text"] = body }
                    replyHandler(dict, nil)
                }
            }
            activeTeacherTask?.resume()

        case "ask":
            guard let endpoint = data["endpoint"] as? String,
                  let payload = data["payload"] as? [String: Any] else {
                resolve(nil, "缺少 API 请求参数")
                return
            }
            let key: String
            if let provided = data["key"] as? String, !provided.isEmpty {
                key = provided
            } else if let k = (volatileURL == endpoint) ? volatileKey : readKeychain(endpoint) {
                key = k
            } else {
                resolve(nil, "请在课前配置有效的 API 密钥")
                return
            }
            guard let url = URL(string: endpoint) else {
                resolve(nil, "API 地址无效")
                return
            }
            var request = URLRequest(url: url)
            request.httpMethod = "POST"
            request.timeoutInterval = 90
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.setValue("Bearer \(key)", forHTTPHeaderField: "Authorization")
            do {
                request.httpBody = try JSONSerialization.data(withJSONObject: payload)
            } catch {
                resolve(nil, "AI 请求参数无法序列化")
                return
            }

            activeTeacherTask = URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
                DispatchQueue.main.async {
                    guard let self else { return }
                    self.activeTeacherTask = nil
                    guard let http = response as? HTTPURLResponse else {
                        let text = (error as? URLError)?.code == .cancelled ? "已停止" : "无法连接服务"
                        replyHandler(nil, text)
                        return
                    }
                    let code = http.statusCode
                    let body = data.flatMap { String(data: $0, encoding: .utf8) } ?? ""
                    var dict: [String: Any] = [ "status": code ]
                    if !body.isEmpty { dict["text"] = body }
                    replyHandler(dict, nil)
                }
            }
            activeTeacherTask?.resume()

        default:
            resolve(nil, "不支持的原生请求：\(action)")
        }
    }

    // MARK: - Keychain

    private func keychainQuery(_ endpoint: String) -> [String: Any] {
        return [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: endpoint,
            kSecAttrService as String: "com.qingke.study.tutor",
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock,
        ]
    }

    private func writeKeychain(_ endpoint: String, _ value: String) -> Bool {
        let match: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: endpoint,
            kSecAttrService as String: "com.qingke.study.tutor",
        ]
        SecItemDelete(match as CFDictionary)
        var query = keychainQuery(endpoint)
        query[kSecValueData as String] = value.data(using: .utf8)
        return SecItemAdd(query as CFDictionary, nil) == errSecSuccess
    }

    private func readKeychain(_ endpoint: String) -> String? {
        // 查询时不能带 kSecAttrAccessible，并且必须声明 kSecReturnData 才会返回数据
        var query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: endpoint,
            kSecAttrService as String: "com.qingke.study.tutor",
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne,
        ]
        var item: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &item)
        guard status == errSecSuccess,
              let data = item as? Data,
              let value = String(data: data, encoding: .utf8) else { return nil }
        return value
    }

    private func deleteKeychain(_ endpoint: String) -> Bool {
        let match: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: endpoint,
            kSecAttrService as String: "com.qingke.study.tutor",
        ]
        let status = SecItemDelete(match as CFDictionary)
        return status == errSecSuccess || status == errSecItemNotFound
    }
}
