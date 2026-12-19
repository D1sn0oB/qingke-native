import SwiftUI

@main
struct QingKeApp: App {
    @StateObject private var model = AppModel()

    var body: some Scene {
        WindowGroup {
            GlassShell()
                .environmentObject(model)
                .statusBarHidden(true)
                .preferredColorScheme(.dark)
        }
    }
}
