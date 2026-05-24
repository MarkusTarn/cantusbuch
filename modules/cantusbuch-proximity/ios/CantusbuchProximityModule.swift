import Darwin
import ExpoModulesCore
import Foundation

private let eventName = "CantusbuchProximityEvent"
private let messageProtocol = "cantusbuch.songBroadcast.v1"
private let broadcastPort: UInt16 = 49331
private let maxPacketBytes = 4096

public class CantusbuchProximityModule: Module {
  private var isListening = false
  private var listenerSocket: Int32 = -1
  private let listenerQueue = DispatchQueue(label: "app.cantusbuch.proximity.listener", qos: .utility)
  private let senderId = UUID().uuidString

  public func definition() -> ModuleDefinition {
    Name("CantusbuchProximity")

    Events(eventName)

    AsyncFunction("startListening") { () in
      try self.startListening()
    }

    AsyncFunction("stopListening") { () in
      self.stopListening()
    }

    AsyncFunction("broadcastSong") { (broadcast: [String: String]) in
      try self.broadcastSong(broadcast)
    }

    AsyncFunction("getStatus") { () -> String in
      return "available"
    }

    OnDestroy {
      self.stopListening()
    }
  }

  private func startListening() throws {
    if isListening {
      return
    }

    let socketFd = socket(AF_INET, SOCK_DGRAM, IPPROTO_UDP)
    if socketFd < 0 {
      throw proximityError("Could not create nearby broadcast listener socket.")
    }

    var reuse: Int32 = 1
    setsockopt(socketFd, SOL_SOCKET, SO_REUSEADDR, &reuse, socklen_t(MemoryLayout<Int32>.size))
    setsockopt(socketFd, SOL_SOCKET, SO_REUSEPORT, &reuse, socklen_t(MemoryLayout<Int32>.size))

    var address = sockaddr_in()
    address.sin_len = UInt8(MemoryLayout<sockaddr_in>.stride)
    address.sin_family = sa_family_t(AF_INET)
    address.sin_port = in_port_t(broadcastPort.bigEndian)
    address.sin_addr = in_addr(s_addr: INADDR_ANY)

    let bindResult = withSockAddr(&address) { sockaddrPointer, sockAddrLength in
      bind(socketFd, sockaddrPointer, sockAddrLength)
    }

    if bindResult < 0 {
      close(socketFd)
      throw proximityError("Could not bind nearby broadcast listener socket.")
    }

    listenerSocket = socketFd
    isListening = true
    sendStatus("available")
    listenerQueue.async { [weak self] in
      self?.listenLoop(socketFd: socketFd)
    }
  }

  private func stopListening() {
    isListening = false

    if listenerSocket >= 0 {
      shutdown(listenerSocket, SHUT_RDWR)
      close(listenerSocket)
      listenerSocket = -1
    }
  }

  private func broadcastSong(_ broadcast: [String: String]) throws {
    guard let slug = broadcast["slug"], !slug.isEmpty, let title = broadcast["title"], !title.isEmpty else {
      throw proximityError("Song broadcast requires a slug and title.")
    }

    let sentAt = Int(Date().timeIntervalSince1970 * 1000)
    let message: [String: Any] = [
      "protocol": messageProtocol,
      "id": "\(senderId):\(slug):\(sentAt)",
      "senderId": senderId,
      "slug": slug,
      "title": title,
      "receivedAt": sentAt
    ]

    let payload = try JSONSerialization.data(withJSONObject: message)
    let socketFd = socket(AF_INET, SOCK_DGRAM, IPPROTO_UDP)

    if socketFd < 0 {
      throw proximityError("Could not create nearby broadcast sender socket.")
    }

    defer {
      close(socketFd)
    }

    var enabled: Int32 = 1
    setsockopt(socketFd, SOL_SOCKET, SO_BROADCAST, &enabled, socklen_t(MemoryLayout<Int32>.size))

    var address = sockaddr_in()
    address.sin_len = UInt8(MemoryLayout<sockaddr_in>.stride)
    address.sin_family = sa_family_t(AF_INET)
    address.sin_port = in_port_t(broadcastPort.bigEndian)
    address.sin_addr = in_addr(s_addr: inet_addr("255.255.255.255"))

    let sentBytes = payload.withUnsafeBytes { rawBuffer -> ssize_t in
      guard let baseAddress = rawBuffer.baseAddress else {
        return -1
      }

      return withSockAddr(&address) { sockaddrPointer, sockAddrLength in
        sendto(socketFd, baseAddress, payload.count, 0, sockaddrPointer, sockAddrLength)
      }
    }

    if sentBytes < 0 {
      sendError(code: "ERR_PROXIMITY_SEND_FAILED", message: "Could not send nearby song broadcast.")
      throw proximityError("Could not send nearby song broadcast.")
    }
  }

  private func listenLoop(socketFd: Int32) {
    var buffer = [UInt8](repeating: 0, count: maxPacketBytes)
    let bufferSize = buffer.count

    while isListening {
      var sourceAddress = sockaddr_in()
      var sourceAddressLength = socklen_t(MemoryLayout<sockaddr_in>.stride)

      let byteCount = buffer.withUnsafeMutableBytes { rawBuffer -> ssize_t in
        guard let baseAddress = rawBuffer.baseAddress else {
          return -1
        }

        return withUnsafeMutablePointer(to: &sourceAddress) { sourcePointer in
          sourcePointer.withMemoryRebound(to: sockaddr.self, capacity: 1) { sockaddrPointer in
            recvfrom(socketFd, baseAddress, bufferSize, 0, sockaddrPointer, &sourceAddressLength)
          }
        }
      }

      if byteCount > 0 {
        let data = Data(buffer.prefix(Int(byteCount)))
        handlePacket(data)
      } else if isListening {
        sendError(code: "ERR_PROXIMITY_LISTEN_FAILED", message: "Nearby broadcast listener stopped unexpectedly.")
        break
      }
    }
  }

  private func handlePacket(_ data: Data) {
    guard
      let message = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
      message["protocol"] as? String == messageProtocol,
      message["senderId"] as? String != senderId,
      let slug = message["slug"] as? String,
      let title = message["title"] as? String,
      !slug.isEmpty,
      !title.isEmpty
    else {
      return
    }

    sendEvent(eventName, [
      "type": "broadcast",
      "broadcast": [
        "id": message["id"] as? String ?? "\(slug):\(Int(Date().timeIntervalSince1970 * 1000))",
        "slug": slug,
        "title": title,
        "receivedAt": message["receivedAt"] as? Int ?? Int(Date().timeIntervalSince1970 * 1000)
      ]
    ])
  }

  private func sendStatus(_ status: String) {
    sendEvent(eventName, ["type": "status", "status": status])
  }

  private func sendError(code: String, message: String) {
    sendEvent(eventName, [
      "type": "error",
      "error": [
        "code": code,
        "message": message
      ]
    ])
  }

  private func withSockAddr<T>(
    _ address: inout sockaddr_in,
    _ body: (UnsafePointer<sockaddr>, socklen_t) -> T
  ) -> T {
    withUnsafePointer(to: &address) { pointer in
      pointer.withMemoryRebound(to: sockaddr.self, capacity: 1) { sockaddrPointer in
        body(sockaddrPointer, socklen_t(MemoryLayout<sockaddr_in>.stride))
      }
    }
  }

  private func proximityError(_ message: String) -> NSError {
    NSError(domain: "CantusbuchProximity", code: 1, userInfo: [NSLocalizedDescriptionKey: message])
  }
}
