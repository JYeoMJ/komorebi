// Launch the standalone build inside a temporary, non-persistent WKWebView.
// No Safari settings, page history or remote debugging session are used.
import AppKit
import WebKit
import Foundation

@MainActor final class Check: NSObject, WKNavigationDelegate {
    let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
    let web: WKWebView
    var timer: Timer?
    var shots = [
        ("arrival", "game.preview('view')"),
        ("spring", "game.preview('all',0,0,0.38,0,15.5)"),
        ("summer", "game.preview('view', -0.4, -0.22, 0.29, 1, 14.8);game.world.shower.toggle();game.advance(2.2)"),
        ("snow", "game.preview('view',-0.16,0,0.34,3,22.3);game.advance(2.77)")
    ]

    override init() {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .nonPersistent()
        configuration.suppressesIncrementalRendering = false
        configuration.userContentController.addUserScript(WKUserScript(source: """
          window.issues=[]
          const error = console.error.bind(console)
          console.error = (...parts)=>{window.issues.push(parts.map(String).join(' ').slice(0,900));error(...parts)}
          window.addEventListener('error',event=>window.issues.push(event.message))
        """, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 1248, height: 780), configuration: configuration)
        super.init()
        web.navigationDelegate = self
    }

    func begin() {
        let file = root.appendingPathComponent("Komorebi.html")
        let url = file.appending(queryItems: [URLQueryItem(name: "test", value: "1")])
        web.loadFileURL(url, allowingReadAccessTo: file)
        timer = Timer.scheduledTimer(withTimeInterval: 55, repeats: false) { _ in
            print("Timed out waiting for the local page")
            exit(1)
        }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        print("WebKit navigation failed",error)
        exit(1)
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        print("Could not open standalone game",error)
        exit(1)
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        Task {
            do {
                let check = try await web.evaluateJavaScript("""
                    JSON.stringify({engine:navigator.userAgent,ready:!!window.ready,testing:!!window.game,issues:window.issues})
                """)
                print(check ?? "no status")
                let ok = try await web.evaluateJavaScript("!!window.ready&&!!window.game&&!issues.length")
                guard ok as? Bool == true else { exit(1) }
                try FileManager.default.createDirectory(at: root.appendingPathComponent("artifacts"), withIntermediateDirectories: true)
                for (key, steps) in shots {
                    let result = try await web.evaluateJavaScript("""
                        (()=>{game.pause();\(steps);game.advance(.24)
                        const c=game.world.studio.canvas
                        if(issues.length)throw Error(issues.join('\\n'))
                        if(c.getContext('webgl2').isContextLost())throw Error('GPU lost')
                        return c.toDataURL('image/png').split(',')[1]})()
                    """)
                    guard let text = result as? String, let png = Data(base64Encoded:text), png.count > 170000 else {
                        print("Empty frame",key)
                        exit(1)
                    }
                    try png.write(to:root.appendingPathComponent("artifacts/webkit-\(key).png"))
                    print(key,png.count)
                }
                print("WebKit drew all four seasons")
                exit(0)
            } catch {
                print(error)
                exit(1)
            }
        }
    }
}

MainActor.assumeIsolated {
    let app = NSApplication.shared
    app.setActivationPolicy(.prohibited)
    let check = Check()
    check.begin()
    withExtendedLifetime(check) { app.run() }
}
