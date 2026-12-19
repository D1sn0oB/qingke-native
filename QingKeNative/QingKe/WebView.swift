import SwiftUI
import WebKit
import UIKit

struct ClassroomWebView: UIViewRepresentable {
    let model: AppModel

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        let content = configuration.userContentController

        // qk 状态使用普通 postMessage；teacher AI 请求需要 replyHandler。
        content.add(model, contentWorld: .page, name: "qk")
        content.addScriptMessageHandler(model, contentWorld: .page, name: "teacher")

        configuration.preferences.javaScriptCanOpenWindowsAutomatically = false

        let web = WKWebView(frame: .zero, configuration: configuration)
        web.navigationDelegate = context.coordinator
        web.allowsBackForwardNavigationGestures = false
        web.scrollView.isScrollEnabled = false
        // 不透明白底；用深色底，避免加载中看到白屏
        web.isOpaque = true
        web.backgroundColor = UIColor(red: 0.11, green: 0.14, blue: 0.15, alpha: 1)
        web.scrollView.backgroundColor = web.backgroundColor

        // 观察 WebView 上的触摸，用于课中 5 秒自动收起；不拦截网页本身的手势
        let watcher = TouchWatcher { [weak model] in model?.touch() }
        watcher.delegate = context.coordinator
        web.addGestureRecognizer(watcher)

        context.coordinator.model = model
        context.coordinator.web = web
        model.web = web

        if let page = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web") {
            web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        } else {
            model.webError = "缺少 Web/index.html 资源"
            web.loadHTMLString("<html><body style='background:#1d2427;color:#fff'>缺少 Web/index.html 资源目录。</body></html>", baseURL: nil)
        }
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    func makeCoordinator() -> Coordinator { Coordinator() }

    final class Coordinator: NSObject, WKNavigationDelegate, UIGestureRecognizerDelegate {
        var model: AppModel?
        var web: WKWebView?

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            DispatchQueue.main.async { [weak self] in
                self?.model?.send("__ping")
            }
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            model?.webError = "载入页面失败：\(error.localizedDescription)"
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            model?.webError = "无法载入：\(error.localizedDescription)"
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            model?.webError = "渲染进程被系统中断，正在重试…"
            webView.reload()
        }

        func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer) -> Bool {
            true
        }
    }
}


/// 只用来“旁听”触摸，自己不识别任何手势，所以不会影响 WKWebView 的点击/拖动。
final class TouchWatcher: UIGestureRecognizer {
    private let notify: () -> Void
    init(notify: @escaping () -> Void) {
        self.notify = notify
        super.init(target: nil, action: nil)
        cancelsTouchesInView = false
        delaysTouchesBegan = false
        delaysTouchesEnded = false
    }
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) {
        notify()
    }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent) {
        notify()
    }
}
