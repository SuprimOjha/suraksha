#include <SPI.h>
#include <LoRa.h>
#include <ArduinoJson.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include "secrets.h"

#define LORA_SS 5
#define LORA_RST 14
#define LORA_DIO0 2
#define LORA_SCK 18
#define LORA_MISO 19
#define LORA_MOSI 23
#define LORA_FREQ 433E6

static const char *EVENT_URL = "https://suraksha-sss.netlify.app/.netlify/functions/watch-event";
static const char *RELAY_ID = "SURAKSHA-RELAY-01";

WiFiClientSecure secureClient;

// This ACK confirms only that the relay received the LoRa packet.
// Cloud delivery is reported separately over the relay's serial log/dashboard.
void sendRelayAck(const char *deviceId, uint32_t seq) {
  StaticJsonDocument<128> ack;
  ack["event"] = "relay_ack";
  ack["device_id"] = deviceId;
  ack["seq"] = seq;
  ack["relay_received"] = true;

  String payload;
  serializeJson(ack, payload);
  LoRa.beginPacket();
  LoRa.print(payload);
  const int result = LoRa.endPacket();
  Serial.printf("Relay ACK %s for seq %lu\n",
                result == 1 ? "sent" : "failed",
                (unsigned long)seq);
}

bool connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return true;

  static unsigned long lastAttempt = 0;
  if (lastAttempt != 0 && millis() - lastAttempt < 10000) return false;
  lastAttempt = millis();

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.println("Connecting to WiFi...");
  const unsigned long started = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - started < 10000) {
    delay(250);
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("WiFi connected. IP: ");
    Serial.println(WiFi.localIP());
    return true;
  }

  Serial.println("WiFi connection pending; will retry later");
  return false;
}

bool forwardEvent(JsonDocument &doc) {
  if (!connectWiFi()) {
    Serial.println("WiFi unavailable; event not forwarded");
    return false;
  }

  String payload;
  serializeJson(doc, payload);

  // Prototype setting: encrypts traffic but does not validate the server certificate.
  // Before real-world safety deployment, replace setInsecure() with a trusted CA certificate.
  secureClient.setInsecure();

  HTTPClient http;
  if (!http.begin(secureClient, EVENT_URL)) {
    Serial.println("Could not initialize HTTPS request");
    return false;
  }

  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", String("Bearer ") + DEVICE_TOKEN);
  http.setTimeout(12000);

  const int status = http.POST(payload);
  const String response = status > 0 ? http.getString() : "";
  http.end();

  Serial.printf("Cloud response: %d %s\n", status, response.c_str());
  const bool accepted = status == 202;
  Serial.println(accepted ? "Cloud accepted event" : "Cloud delivery failed");
  return accepted;
}

void setup() {
  Serial.begin(115200);

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);

  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  if (!LoRa.begin(LORA_FREQ)) {
    Serial.println("LoRa init failed. Check RA-02 wiring.");
    while (true) delay(1000);
  }

  LoRa.setSyncWord(0x12);
  LoRa.setSpreadingFactor(7);
  LoRa.setSignalBandwidth(125E3);
  LoRa.setCodingRate4(5);
  LoRa.enableCrc();

  Serial.println("SURAKSHA WiFi relay ready");
  connectWiFi();
}

void loop() {
  const int packetSize = LoRa.parsePacket();
  if (!packetSize) {
    if (WiFi.status() != WL_CONNECTED) connectWiFi();
    delay(5);
    return;
  }

  String packet;
  while (LoRa.available()) packet += (char)LoRa.read();

  StaticJsonDocument<384> doc;
  if (deserializeJson(doc, packet)) {
    Serial.println("Ignored malformed LoRa packet");
    return;
  }

  const char *eventName = doc["event"] | "";
  const char *deviceId = doc["device_id"] | "";
  const uint32_t seq = doc["seq"] | 0;

  if (strcmp(deviceId, DEVICE_ID) != 0 ||
      (strcmp(eventName, "sos") != 0 && strcmp(eventName, "heartbeat") != 0)) {
    Serial.println("Ignored packet: device/event mismatch");
    return;
  }

  doc["relay_id"] = RELAY_ID;
  doc["rssi"] = LoRa.packetRssi();
  doc["snr"] = LoRa.packetSnr();

  Serial.printf("Received %s from %s (seq %lu)\n",
                eventName, deviceId, (unsigned long)seq);

  // Respond immediately so a slow HTTPS request cannot outlast the watch's
  // 2.5-second LoRa ACK window. This confirms relay reception, not cloud delivery.
  sendRelayAck(deviceId, seq);

  // Cloud delivery continues after the watch has received its relay ACK.
  const bool cloudAccepted = forwardEvent(doc);
  Serial.printf("Cloud status for seq %lu: %s\n",
                (unsigned long)seq,
                cloudAccepted ? "accepted" : "not accepted");
}
