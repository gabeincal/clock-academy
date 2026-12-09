import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = ClockViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

/* Local Capacitor bridge: tactile feedback without a third-party dependency. */
class ClockViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ClockHapticsPlugin())
    }
}

@objc(ClockHapticsPlugin)
public class ClockHapticsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ClockHapticsPlugin"
    public let jsName = "ClockHaptics"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "pulse", returnType: CAPPluginReturnPromise)
    ]
    private lazy var selection = UISelectionFeedbackGenerator()
    private lazy var impact = UIImpactFeedbackGenerator(style: .light)

    @objc func pulse(_ call: CAPPluginCall) {
        let kind = call.getString("kind") ?? ""
        DispatchQueue.main.async {
            switch kind {
            case "prepare":
                self.selection.prepare()
                self.impact.prepare()
            case "tick":
                self.selection.selectionChanged()
                self.selection.prepare()
            case "snap":
                self.impact.impactOccurred()
            default:
                break
            }
            call.resolve()
        }
    }
}
