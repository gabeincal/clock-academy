import UIKit
import Capacitor
import AVFoundation
import StoreKit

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
    /* One shared audio session for the whole app. Without this, WebKit's click sounds and
       narration keep switching the session, which mutes the native music and obeys the
       silent switch. Playback + mix lets music, clicks and voice play together, even when
       the ring/silent switch is on, without stopping the user's own music apps. */
    private func configureAudioSession() {
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? session.setActive(true)
    }

    override func viewDidLoad() {
        configureAudioSession()
        super.viewDidLoad()
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            self?.configureAudioSession()
        }
    }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ClockHapticsPlugin())
        bridge?.registerPluginInstance(ClockWelcomeAudioPlugin())
        bridge?.registerPluginInstance(ClockReviewPlugin())
        bridge?.registerPluginInstance(ClockStoragePlugin())
        bridge?.registerPluginInstance(ClockPrintPlugin())
        bridge?.registerPluginInstance(ClockPurchasePlugin())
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


/* System-only App Store reviews. No rating, learner identity or review text is
   collected by the app; only device-local scheduling metadata is retained. */
@objc(ClockReviewPlugin)
public class ClockReviewPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ClockReviewPlugin"
    public let jsName = "ClockReview"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "recordMission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestIfEligible", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestNow", returnType: CAPPluginReturnPromise)
    ]
    private let defaults = UserDefaults.standard
    private let daysKey = "academy.review.successfulDays"
    private let requestKey = "academy.review.lastRequest"

    @objc func recordMission(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let day = call.getString("day"),
                  day.range(of: #"^\d{4}-\d{2}-\d{2}$"#, options: .regularExpression) != nil else {
                call.resolve()
                return
            }
            var days = self.defaults.stringArray(forKey: self.daysKey) ?? []
            if !days.contains(day) {
                days.append(day)
                self.defaults.set(Array(days.suffix(3)), forKey: self.daysKey)
            }
            call.resolve()
        }
    }

    /* Called only after a grown-up passes the grown-up gate in the app (Kids Category rule).
       StoreKit still decides whether the sheet is actually shown. */
    @objc func requestNow(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let scene = self.bridge?.viewController?.viewIfLoaded?.window?.windowScene,
                  scene.activationState == .foregroundActive else {
                call.resolve()
                return
            }
            self.defaults.set(Date(), forKey: self.requestKey)
            if #available(iOS 18.0, *) {
                AppStore.requestReview(in: scene)
            } else {
                SKStoreReviewController.requestReview(in: scene)
            }
            call.resolve()
        }
    }

    @objc func requestIfEligible(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let days = self.defaults.stringArray(forKey: self.daysKey) ?? []
            let now = Date()
            let last = self.defaults.object(forKey: self.requestKey) as? Date
            guard days.count >= 3,
                  last.map({ now.timeIntervalSince($0) >= 120 * 24 * 60 * 60 }) ?? true,
                  let scene = self.bridge?.viewController?.viewIfLoaded?.window?.windowScene,
                  scene.activationState == .foregroundActive else {
                call.resolve()
                return
            }
            // StoreKit decides whether the sheet is actually displayed.
            // Record attempts, not presumed reviews, to avoid repeated requests.
            self.defaults.set(now, forKey: self.requestKey)
            self.defaults.removeObject(forKey: self.daysKey)
            if #available(iOS 18.0, *) {
                AppStore.requestReview(in: scene)
            } else {
                SKStoreReviewController.requestReview(in: scene)
            }
            call.resolve()
        }
    }
}


/* Native copy of saved progress (see native-storage.js). iOS can clear a web view's
   localStorage when the device runs low on space; this file in Application Support is kept
   and included in device/iCloud backups. Values are opaque strings owned by the web app. */
@objc(ClockStoragePlugin)
public class ClockStoragePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ClockStoragePlugin"
    public let jsName = "ClockStorage"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getAll", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise)
    ]
    private static let keyPrefix = "clock-academy-"
    // Serial queue: saves are written in the order the app made them.
    private let queue = DispatchQueue(label: "co.kailuna.academy.storage")

    private var fileURL: URL? {
        guard let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else { return nil }
        let folder = support.appendingPathComponent("KailunaAcademy", isDirectory: true)
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        return folder.appendingPathComponent("saved-progress.json")
    }

    private func readValues() -> [String: String] {
        guard let url = fileURL,
              let data = try? Data(contentsOf: url),
              let values = (try? JSONSerialization.jsonObject(with: data)) as? [String: String] else { return [:] }
        return values
    }

    @objc func getAll(_ call: CAPPluginCall) {
        queue.async {
            call.resolve(["values": self.readValues()])
        }
    }

    /* set({ key, value }) saves a value; value null removes the key. */
    @objc func set(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), key.hasPrefix(Self.keyPrefix) else {
            call.reject("Unsupported key")
            return
        }
        let value = call.getString("value")
        queue.async {
            var values = self.readValues()
            if let value = value { values[key] = value } else { values.removeValue(forKey: key) }
            do {
                guard let url = self.fileURL else { throw CocoaError(.fileNoSuchFile) }
                let data = try JSONSerialization.data(withJSONObject: values)
                try data.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
                call.resolve()
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }
}


/* Certificate printing. window.print() does nothing in an iOS web view, so the app asks for
   the system print sheet instead. WebKit lays the page out with the print stylesheet, which
   shows only the open certificate. The sheet also offers Save to Files as a PDF. */
@objc(ClockPrintPlugin)
public class ClockPrintPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ClockPrintPlugin"
    public let jsName = "ClockPrint"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "printPage", returnType: CAPPluginReturnPromise)
    ]

    @objc func printPage(_ call: CAPPluginCall) {
        let jobName = call.getString("jobName") ?? "Kailuna Academy"
        DispatchQueue.main.async {
            guard let webView = self.bridge?.webView, UIPrintInteractionController.isPrintingAvailable else {
                call.reject("Printing is not available")
                return
            }
            let info = UIPrintInfo(dictionary: nil)
            info.outputType = .general
            info.jobName = jobName
            let controller = UIPrintInteractionController.shared
            controller.printInfo = info
            controller.printFormatter = webView.viewPrintFormatter()
            let completion: UIPrintInteractionController.CompletionHandler = { _, completed, error in
                if let error = error { call.reject(error.localizedDescription) }
                else { call.resolve(["completed": completed]) }
            }
            if UIDevice.current.userInterfaceIdiom == .pad {
                // On iPad the sheet is a popover and needs an anchor.
                controller.present(from: CGRect(x: webView.bounds.midX, y: webView.bounds.maxY - 80, width: 1, height: 1),
                                   in: webView, animated: true, completionHandler: completion)
            } else {
                controller.present(animated: true, completionHandler: completion)
            }
        }
    }
}


/* Lifetime unlock (StoreKit 2). One non-consumable product; its price lives in App Store
   Connect. The web app (purchase.js) decides what is locked; this only talks to the App Store.
   status()   -> { entitled, price?, installDate? }  installDate = first download, in ms
   purchase() -> { status: success | pending | cancelled | failed }
   restore()  -> { entitled }  (asks the App Store to sync, which may ask for the Apple ID) */
@objc(ClockPurchasePlugin)
public class ClockPurchasePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ClockPurchasePlugin"
    public let jsName = "ClockPurchase"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]
    private static let productId = "com.kailuna.clockacademy.lifetime"
    private var updates: Task<Void, Never>?

    /* Finish purchases that complete outside the app (Ask to Buy approvals, other devices). */
    override public func load() {
        updates = Task.detached {
            for await result in Transaction.updates {
                if case .verified(let transaction) = result { await transaction.finish() }
            }
        }
    }

    deinit { updates?.cancel() }

    private func isUnlocked() async -> Bool {
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result,
               transaction.productID == Self.productId,
               transaction.revocationDate == nil {
                return true
            }
        }
        return false
    }

    @objc func status(_ call: CAPPluginCall) {
        Task {
            var out: [String: Any] = ["entitled": await self.isUnlocked()]
            if let product = try? await Product.products(for: [Self.productId]).first {
                out["price"] = product.displayPrice
            }
            if #available(iOS 16.0, *) {
                if let result = try? await AppTransaction.shared, case .verified(let app) = result {
                    out["installDate"] = app.originalPurchaseDate.timeIntervalSince1970 * 1000
                }
            }
            call.resolve(out)
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        Task {
            do {
                guard let product = try await Product.products(for: [Self.productId]).first else {
                    call.reject("The unlock is not available right now")
                    return
                }
                switch try await product.purchase() {
                case .success(let verification):
                    if case .verified(let transaction) = verification {
                        await transaction.finish()
                        call.resolve(["status": "success"])
                    } else {
                        call.resolve(["status": "failed"])
                    }
                case .pending:
                    call.resolve(["status": "pending"])
                case .userCancelled:
                    call.resolve(["status": "cancelled"])
                @unknown default:
                    call.resolve(["status": "failed"])
                }
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            do {
                try await AppStore.sync()
                call.resolve(["entitled": await self.isUnlocked()])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }
}
