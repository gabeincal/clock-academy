import UIKit
import Capacitor
import AVFoundation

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
        bridge?.registerPluginInstance(ClockWelcomeAudioPlugin())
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
            case "snap", "tap":
                self.impact.impactOccurred()
                self.impact.prepare()
            default:
                break
            }
            call.resolve()
        }
    }
}

/* Native welcome music bypasses WebKit's Web Audio activation requirement.
   Keep the default audio session behavior, including the device's silent mode. */
@objc(ClockWelcomeAudioPlugin)
public class ClockWelcomeAudioPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ClockWelcomeAudioPlugin"
    public let jsName = "ClockWelcomeAudio"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "announceLanguage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopAnnouncement", returnType: CAPPluginReturnPromise)
    ]

    private var player: AVAudioPlayer?
    private var wanted = false
    private var track = "calm-1"
    private var ducked = false
    private var announcementPlayer: AVAudioPlayer?
    private var foreground = false
    private var observers: [NSObjectProtocol] = []

    private func observeLifecycle() {
        guard observers.isEmpty else { return }
        foreground = UIApplication.shared.applicationState == .active ||
            UIApplication.shared.connectedScenes.contains { $0.activationState == .foregroundActive }
        let center = NotificationCenter.default
        observers.append(center.addObserver(forName: UIScene.didActivateNotification, object: nil, queue: .main) { [weak self] _ in
            self?.foreground = true
            try? self?.applyState()
        })
        observers.append(center.addObserver(forName: UIScene.willDeactivateNotification, object: nil, queue: .main) { [weak self] _ in
            self?.foreground = false
            self?.player?.pause()
            self?.announcementPlayer?.stop()
            self?.announcementPlayer = nil
        })
        observers.append(center.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in
            self?.foreground = false
            self?.player?.pause()
            self?.announcementPlayer?.stop()
            self?.announcementPlayer = nil
        })
        observers.append(center.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            self?.foreground = true
            try? self?.applyState()
        })
    }

    private func applyState() throws {
        guard wanted && foreground else {
            player?.pause()
            return
        }
        if player == nil {
            guard let url = Bundle.main.url(forResource: track, withExtension: "mp3", subdirectory: "public/audio/welcome") else {
                throw NSError(domain: "ClockWelcomeAudio", code: 1, userInfo: [NSLocalizedDescriptionKey: "Bundled welcome music not found"])
            }
            let audio = try AVAudioPlayer(contentsOf: url)
            audio.numberOfLoops = -1
            audio.volume = 0
            audio.prepareToPlay()
            player = audio
        }
        guard let player = player else { return }
        player.setVolume(ducked ? 0.38 : 0.65, fadeDuration: 0.25)
        if !player.isPlaying && !player.play() {
            throw NSError(domain: "ClockWelcomeAudio", code: 2, userInfo: [NSLocalizedDescriptionKey: "Welcome music playback could not start"])
        }
    }

    @objc func setState(_ call: CAPPluginCall) {
        let play = call.getBool("play") ?? false
        let duck = call.getBool("duck") ?? false
        let requestedTrack = call.getString("track") ?? "calm-1"
        DispatchQueue.main.async {
            self.observeLifecycle()
            self.wanted = play
            self.ducked = duck
            let next = ["calm-1", "calm-2"].contains(requestedTrack) ? requestedTrack : "calm-1"
            if next != self.track {
                self.player?.stop()
                self.player = nil
                self.track = next
            }
            do {
                try self.applyState()
                call.resolve()
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func announceLanguage(_ call: CAPPluginCall) {
        let lang = call.getString("lang") ?? ""
        DispatchQueue.main.async {
            self.observeLifecycle()
            self.announcementPlayer?.stop()
            self.announcementPlayer = nil
            guard self.foreground, ["en", "es"].contains(lang) else { call.resolve(); return }
            let name = lang == "es" ? "espanol" : "english"
            do {
                guard let url = Bundle.main.url(forResource: name, withExtension: "mp3", subdirectory: "public/audio/welcome") else {
                    throw NSError(domain: "ClockWelcomeAudio", code: 3, userInfo: [NSLocalizedDescriptionKey: "Bundled language announcement not found"])
                }
                let audio = try AVAudioPlayer(contentsOf: url)
                audio.volume = 1
                audio.prepareToPlay()
                self.announcementPlayer = audio
                guard audio.play() else { throw NSError(domain: "ClockWelcomeAudio", code: 4, userInfo: [NSLocalizedDescriptionKey: "Language announcement could not start"]) }
                call.resolve()
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func stopAnnouncement(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.announcementPlayer?.stop()
            self.announcementPlayer = nil
            call.resolve()
        }
    }

    deinit {
        announcementPlayer?.stop()
        player?.stop()
        for observer in observers { NotificationCenter.default.removeObserver(observer) }
    }
}
