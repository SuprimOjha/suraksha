#include <Wire.h>
#include <SPI.h>
#include <LoRa.h>
#include <TinyGPSPlus.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SH110X.h>
#include <ArduinoJson.h>

#define OLED_SDA 21
#define OLED_SCL 22
#define GPS_RX 16
#define GPS_TX 17
#define SOS_PIN 32
#define LORA_SS 5
#define LORA_RST 14
#define LORA_DIO0 2
#define LORA_SCK 18
#define LORA_MISO 19
#define LORA_MOSI 23
#define LORA_FREQ 433E6

const char* DEVICE_ID = "SURAKSHA-WATCH-01";
HardwareSerial GPSSerial(2);
TinyGPSPlus gps;
Adafruit_SH1106G display(128, 64, &Wire, -1);
bool previousButton = HIGH;
unsigned long lastDebounce = 0, lastHeartbeat = 0;
bool stableButton = HIGH;
uint32_t sequenceNo = 0;

void drawStatus(const char* line1, const char* line2) {
  display.clearDisplay(); display.setTextColor(SH110X_WHITE);
  display.setTextSize(1); display.setCursor(0, 0); display.println("SURAKSHA WATCH");
  display.drawLine(0, 12, 127, 12, SH110X_WHITE);
  display.setCursor(0, 20); display.println(line1);
  display.setCursor(0, 36); display.println(line2);
  display.display();
}

bool sendPacket(const char* eventName) {
  StaticJsonDocument<220> doc;
  doc["v"] = 1; doc["device_id"] = DEVICE_ID; doc["event"] = eventName;
  doc["seq"] = ++sequenceNo;
  doc["gps_valid"] = gps.location.isValid() && gps.location.age() < 10000;
  if (doc["gps_valid"].as<bool>()) {
    doc["latitude"] = gps.location.lat();
    doc["longitude"] = gps.location.lng();
    doc["gps_accuracy_m"] = gps.hdop.isValid() ? gps.hdop.hdop() * 5.0 : 25.0;
    doc["satellites"] = gps.satellites.isValid() ? gps.satellites.value() : 0;
  }
  char payload[240];
  const size_t len = serializeJson(doc, payload, sizeof(payload));
  if (!len || len >= sizeof(payload)) return false;
  LoRa.beginPacket(); LoRa.write((const uint8_t*)payload, len);
  const bool ok = LoRa.endPacket() == 1;
  return ok;
}

void setup() {
  pinMode(SOS_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  GPSSerial.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);
  Wire.begin(OLED_SDA, OLED_SCL);
  display.begin(0x3C, true);
  drawStatus("Starting GPS...", "LoRa starting");
  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  if (!LoRa.begin(LORA_FREQ)) { drawStatus("LoRa init failed", "Check RA-02 wiring"); while (true) delay(1000); }
  LoRa.setSyncWord(0x12); LoRa.setSpreadingFactor(7); LoRa.setSignalBandwidth(125E3);
  LoRa.setCodingRate4(5); LoRa.enableCrc(); LoRa.setTxPower(17);
  drawStatus("LoRa ready", "Waiting for GPS");
}

void loop() {
  while (GPSSerial.available()) gps.encode(GPSSerial.read());
  const bool raw = digitalRead(SOS_PIN);
  if (raw != previousButton) { previousButton = raw; lastDebounce = millis(); }
  if (millis() - lastDebounce > 45 && raw != stableButton) {
    stableButton = raw;
    if (stableButton == LOW) {
      const bool sent = sendPacket("sos");
      drawStatus(sent ? "SOS SENT" : "SOS TX FAILED", gps.location.isValid() ? "GPS fix available" : "Waiting for GPS");
      delay(120);
    }
  }
  if (millis() - lastHeartbeat > 30000) {
    lastHeartbeat = millis();
    sendPacket("heartbeat");
    drawStatus(gps.location.isValid() ? "GPS FIX OK" : "GPS SEARCHING", "LoRa link active");
  }
}
