package app.cantusbuch.proximity

import expo.modules.core.arguments.ReadableArguments
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONObject
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.SocketException
import java.nio.charset.StandardCharsets
import java.util.UUID
import java.util.concurrent.Executors

private const val EVENT_NAME = "CantusbuchProximityEvent"
private const val MESSAGE_PROTOCOL = "cantusbuch.songBroadcast.v1"
private const val BROADCAST_PORT = 49331
private const val MAX_PACKET_BYTES = 4096

class CantusbuchProximityModule : Module() {
  @Volatile
  private var isListening = false
  private var listenerSocket: DatagramSocket? = null
  private val listenerExecutor = Executors.newSingleThreadExecutor()
  private val senderId = UUID.randomUUID().toString()

  override fun definition() = ModuleDefinition {
    Name("CantusbuchProximity")

    Events(EVENT_NAME)

    AsyncFunction("startListening") {
      startListening()
    }

    AsyncFunction("stopListening") {
      stopListening()
    }

    AsyncFunction("broadcastSong") { broadcast: ReadableArguments ->
      broadcastSong(broadcast)
    }

    AsyncFunction("getStatus") {
      "available"
    }

    OnDestroy {
      stopListening()
      listenerExecutor.shutdownNow()
    }
  }

  private fun startListening() {
    if (isListening) {
      return
    }

    try {
      val socket = DatagramSocket(null).apply {
        reuseAddress = true
        broadcast = true
        bind(InetSocketAddress(BROADCAST_PORT))
      }

      listenerSocket = socket
      isListening = true
      sendStatus("available")
      listenerExecutor.execute { listenLoop(socket) }
    } catch (error: SocketException) {
      isListening = false
      sendError("ERR_PROXIMITY_LISTEN_FAILED", "Could not start nearby broadcast listener.", error)
      throw CodedException("ERR_PROXIMITY_LISTEN_FAILED", "Could not start nearby broadcast listener.", error)
    }
  }

  private fun stopListening() {
    isListening = false
    listenerSocket?.close()
    listenerSocket = null
  }

  private fun broadcastSong(broadcast: ReadableArguments) {
    val slug = broadcast.getString("slug").orEmpty()
    val title = broadcast.getString("title").orEmpty()

    if (slug.isBlank() || title.isBlank()) {
      throw CodedException("ERR_PROXIMITY_INVALID_BROADCAST", "Song broadcast requires a slug and title.", null)
    }

    val sentAt = System.currentTimeMillis()
    val payload = JSONObject()
      .put("protocol", MESSAGE_PROTOCOL)
      .put("id", "$senderId:$slug:$sentAt")
      .put("senderId", senderId)
      .put("slug", slug)
      .put("title", title)
      .put("receivedAt", sentAt)
      .toString()
      .toByteArray(StandardCharsets.UTF_8)

    try {
      DatagramSocket().use { socket ->
        socket.broadcast = true
        val address = InetAddress.getByName("255.255.255.255")
        val packet = DatagramPacket(payload, payload.size, address, BROADCAST_PORT)
        socket.send(packet)
      }
    } catch (error: Exception) {
      sendError("ERR_PROXIMITY_SEND_FAILED", "Could not send nearby song broadcast.", error)
      throw CodedException("ERR_PROXIMITY_SEND_FAILED", "Could not send nearby song broadcast.", error)
    }
  }

  private fun listenLoop(socket: DatagramSocket) {
    val buffer = ByteArray(MAX_PACKET_BYTES)

    while (isListening && !socket.isClosed) {
      try {
        val packet = DatagramPacket(buffer, buffer.size)
        socket.receive(packet)
        handlePacket(packet.data.copyOf(packet.length))
      } catch (error: SocketException) {
        if (isListening) {
          sendError("ERR_PROXIMITY_LISTEN_FAILED", "Nearby broadcast listener stopped unexpectedly.", error)
        }
        break
      } catch (error: Exception) {
        sendError("ERR_PROXIMITY_PACKET_FAILED", "Could not read nearby broadcast packet.", error)
      }
    }
  }

  private fun handlePacket(packetData: ByteArray) {
    val message = JSONObject(String(packetData, StandardCharsets.UTF_8))

    if (message.optString("protocol") != MESSAGE_PROTOCOL) {
      return
    }

    if (message.optString("senderId") == senderId) {
      return
    }

    val slug = message.optString("slug")
    val title = message.optString("title")

    if (slug.isBlank() || title.isBlank()) {
      return
    }

    sendEvent(
      EVENT_NAME,
      mapOf(
        "type" to "broadcast",
        "broadcast" to mapOf(
          "id" to message.optString("id", "$slug:${System.currentTimeMillis()}"),
          "slug" to slug,
          "title" to title,
          "receivedAt" to message.optLong("receivedAt", System.currentTimeMillis())
        )
      )
    )
  }

  private fun sendStatus(status: String) {
    sendEvent(EVENT_NAME, mapOf("type" to "status", "status" to status))
  }

  private fun sendError(code: String, message: String, cause: Throwable) {
    sendEvent(
      EVENT_NAME,
      mapOf(
        "type" to "error",
        "error" to mapOf(
          "code" to code,
          "message" to (cause.localizedMessage ?: message)
        )
      )
    )
  }
}
