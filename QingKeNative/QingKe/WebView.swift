import SwiftUI
import WebKit

struct ClassroomWebView: UIViewRepresentable {
    let model: AppModel

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        let content = configuration.userContentController

        // 注册两个桥接名：qk 接收状态；teacher 处理 AI 请求
        content.addScriptMessageHandler(model, contentWorld: .page, name: "qk")
        content.addScriptMessageHandler(model, contentWorld: .page, name: "teacher")

        configuration.preferences.javaScriptCanOpenWindowsAutomatically = false

        let web = WKWebView(frame: .zero, configuration: configuration)
        web.navigationDelegate = context.coordinator
        web.allowsBackForwardNavigationGestures = false
        web.scrollView.isScrollEnabled = false
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.automaticallyAdjustsScrollIndicatorInsets = false


        context.coordinator.model = model
        context.coordinator.web = web
        model.web = web

        if let page = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web") {
            web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        } else {
            web.loadHTMLString("<html><body style='background:#1d2427;color:#fff'>缺少 Web/index.html 资源目录。</body></html>", baseURL: nil)
        }
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    func makeCoordinator() -> Coordinator { Coordinator() }

    final class Coordinator: NSObject, WKNavigationDelegate {
        var model: AppModel?
        var web: WKWebView?

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            // 加载完成后请求一次状态
            DispatchQueue.main.async { [weak self] in
                self?.model?.send("__ping")
            }
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            webView.reload()
        }
    }
}
