#include <ArduinoJson.h>

// SURAKSHA student prototype firmware.
// USB serial JSON-lines only: this does NOT send SMS or contact emergency services.
constexpr uint8_t SOS_BUTTON_PIN = 27;  // Button between GPIO27 and GND
constexpr uint8_t STATUS_LED_PIN = 2;  // Change for your ESP32 board if needed
constexpr unsigned long DEBOUNCE_MS = 50;
constexpr unsigned long TELEMETRY_INTERVAL_MS = 3000;

bool stableButtonState = HIGH;
bool lastRawButtonState = HIGH;
bool sosAlreadyReported = false;
unsigned long lastDebounceAt = 0;
unsigned long lastTelemetryAt = 0;
const char* DEVICE_ID = "suraksha-esp32";

void sendJson(JsonDocument& doc) {
  serializeJson(doc, Serial);
  Serial.println();
}

void sendTelemetry() {
  StaticJsonDocument<192> doc;
  doc["type"] = "telemetry";
  doc["device_id"] = DEVICE_ID;
  doc["button"] = stableButtonState == LOW ? "pressed" : "released";
  doc["uptime_ms"] = millis();
  doc["transport"] = "usb_serial";
  sendJson(doc);
}

void sendSosEvent() {
  StaticJsonDocument<160> doc;
  doc["type"] = "sos";
  doc["device_id"] = DEVICE_ID;
  doc["trigger"] = "physical_button";
  doc["uptime_ms"] = millis();
  sendJson(doc);
}

void handleSerialCommand() {
  if (!Serial.available()) return;
  String line = Serial.readStringUntil('\n');
  line.trim();
  if (line.isEmpty()) return;

  StaticJsonDocument<192> incoming;
  if (deserializeJson(incoming, line)) return;
  const char* type = incoming["type"] | "";
  const char* command = incoming["command"] | "";

  if (strcmp(type, "command") == 0 && strcmp(command, "ping") == 0) {
    StaticJsonDocument<96> response;
    response["type"] = "pong";
    response["device_id"] = DEVICE_ID;
    response["uptime_ms"] = millis();
    sendJson(response);
  }
}

void setup() {
  pinMode(SOS_BUTTON_PIN, INPUT_PULLUP);
  pinMode(STATUS_LED_PIN, OUTPUT);
  digitalWrite(STATUS_LED_PIN, LOW);
  Serial.begin(115200);
  Serial.setTimeout(30);
  delay(300);
  StaticJsonDocument<128> hello;
  hello["type"] = "hello";
  hello["device_id"] = DEVICE_ID;
  hello["firmware"] = "0.1.0";
  hello["transport"] = "usb_serial";
  sendJson(hello);
}

void loop() {
  handleSerialCommand();

  const unsigned long now = millis();
  const bool raw = digitalRead(SOS_BUTTON_PIN);
  if (raw != lastRawButtonState) {
    lastDebounceAt = now;
    lastRawButtonState = raw;
  }

  if ((now - lastDebounceAt) >= DEBOUNCE_MS && raw != stableButtonState) {
    stableButtonState = raw;
    if (stableButtonState == LOW) {
      digitalWrite(STATUS_LED_PIN, HIGH);
      if (!sosAlreadyReported) {
        sendSosEvent();
        sosAlreadyReported = true;
      }
    } else {
      digitalWrite(STATUS_LED_PIN, LOW);
      sosAlreadyReported = false;
    }
  }

  if (now - lastTelemetryAt >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryAt = now;
    sendTelemetry();
  }
}
