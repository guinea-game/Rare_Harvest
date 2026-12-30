import ExpoModulesCore
import UIKit

/// 가로 화면에서 노치가 어느 쪽인지: 창(window scene)의 실제 화면 방향을 읽는다.
/// expo-screen-orientation 은 가로 → 반대쪽 가로(180°)로 돌릴 때 놓치는 경우가 있어 따로 둔다.
/// 'left' · 'right' (노치가 있는 쪽), 세로이거나 모르면 'none'.
public class NotchSideModule: Module {
  private var observer: NSObjectProtocol?

  public func definition() -> ModuleDefinition {
    Name("NotchSide")
    Events("onChange")

    Function("get") { () -> String in
      return Self.read()
    }

    OnStartObserving {
      DispatchQueue.main.async {
        UIDevice.current.beginGeneratingDeviceOrientationNotifications()
        self.observer = NotificationCenter.default.addObserver(forName: UIDevice.orientationDidChangeNotification, object: nil, queue: .main) { [weak self] _ in
          // 화면이 다 돌아간 뒤에 창 방향이 바뀌므로 조금 기다렸다 읽는다.
          for delay in [0.05, 0.35, 0.8] {
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) {
              self?.sendEvent("onChange", ["side": Self.read()])
            }
          }
        }
      }
    }

    OnStopObserving {
      DispatchQueue.main.async {
        if let o = self.observer { NotificationCenter.default.removeObserver(o) }
        self.observer = nil
      }
    }
  }

  static func read() -> String {
    let work = { () -> String in
      let scene = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first { $0.activationState == .foregroundActive }
        ?? UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first
      switch scene?.interfaceOrientation {
      // 화면 방향 LandscapeLeft = 홈 표시줄이 왼쪽 = 노치가 오른쪽.
      case .landscapeLeft: return "right"
      case .landscapeRight: return "left"
      default: return "none"
      }
    }
    if Thread.isMainThread { return work() }
    return DispatchQueue.main.sync(execute: work)
  }
}
