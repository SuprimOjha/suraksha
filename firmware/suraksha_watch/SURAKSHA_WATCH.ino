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

const char *DEVICE_ID = "SURAKSHA-WATCH-01";
HardwareSerial GPSSerial(2);
TinyGPSPlus gps;
Adafruit_SH1106G display(128, 64, &Wire, -1);

bool previousButton = HIGH;
bool stableButton = HIGH;
unsigned long lastDebounce = 0;
unsigned long lastHeartbeat = 0;
uint32_t sequenceNo = 0;

void drawStatus(const char *line1, const char *line2) {
  display.clearDisplay();
  display.setTextColor(SH110X_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("SURAKSHA WATCH");
  display.drawLine(0, 12, 127, 12, SH110X_WHITE);
  display.setCursor(0, 20);
  display.println(line1);
  display.setCursor(0, 36);
  display.println(line2);
  display.display();
}

// This waits only for confirmation that the relay received the LoRa packet.
// It deliberately does not claim that the cloud accepted the event.
bool waitForRelayAck(uint32_t expectedSeq, unsigned long timeoutMs) {
  LoRa.receive();
  const unsigned long started = millis();

  while (millis() - started < timeoutMs) {
    const int packetSize = LoRa.parsePacket();
    if (packetSize) {
      String response;
      while (LoRa.available()) response += (char)LoRa.read();

      StaticJsonDocument<160> ack;
      if (!deserializeJson(ack, response) &&
          strcmp(ack["event"] | "", "relay_ack") == 0 &&
          strcmp(ack["device_id"] | "", DEVICE_ID) == 0 &&
          (uint32_t)(ack["seq"] | 0) == expectedSeq) {
        return ack["relay_received"] | false;
      }
    }
    delay(5);
  }
  return false;
}

bool sendPacket(const char *eventName) {
  StaticJsonDocument<256> doc;
  doc["v"] = 1;
  doc["device_id"] = DEVICE_ID;
  doc["event"] = eventName;
  const uint32_t currentSeq = ++sequenceNo;
  doc["seq"] = currentSeq;

  const bool gpsValid = gps.location.isValid() && gps.location.age() < 10000;
  doc["gps_valid"] = gpsValid;
  if (gpsValid) {
    doc["latitude"] = gps.location.lat();
    doc["longitude"] = gps.location.lng();
    doc["gps_accuracy_m"] = gps.hdop.isValid() ? gps.hdop.hdop() * 5.0 : 25.0;
    doc["satellites"] = gps.satellites.isValid() ? gps.satellites.value() : 0;
  }

  String payload;
  serializeJson(doc, payload);
  LoRa.idle();
  LoRa.beginPacket();
  LoRa.print(payload);
  if (LoRa.endPacket() != 1) return false;

  return waitForRelayAck(currentSeq, 2500);
}

void setup() {
  pinMode(SOS_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  GPSSerial.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);
  Wire.begin(OLED_SDA, OLED_SCL);
  display.begin(0x3C, true);
  drawStatus("Starting GPS...", "Starting LoRa");

  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  if (!LoRa.begin(LORA_FREQ)) {
    drawStatus("LoRa init failed", "Check RA-02 wiring");
    while (true) delay(1000);
  }

  LoRa.setSyncWord(0x12);
  LoRa.setSpreadingFactor(7);
  LoRa.setSignalBandwidth(125E3);
  LoRa.setCodingRate4(5);
  LoRa.enableCrc();
  LoRa.setTxPower(17);
  LoRa.receive();

  drawStatus("LoRa ready", "Waiting for GPS");
}

void loop() {
  while (GPSSerial.available()) gps.encode(GPSSerial.read());

  const bool raw = digitalRead(SOS_PIN);
  if (raw != previousButton) {
    previousButton = raw;
    lastDebounce = millis();
  }

  if (millis() - lastDebounce > 45 && raw != stableButton) {
    stableButton = raw;
    if (stableButton == LOW) {
      drawStatus("Sending SOS...", "Contacting relay");
      const bool relayReceived = sendPacket("sos");
      drawStatus(relayReceived ? "SOS TO RELAY" : "SOS NOT CONFIRMED",
                 gps.location.isValid() ? "GPS fix available" : "No GPS fix");
      delay(250);
    }
  }

  if (millis() - lastHeartbeat >= 30000) {
    lastHeartbeat = millis();
    const bool relayConnected = sendPacket("heartbeat");
    drawStatus(gps.location.isValid() ? "GPS FIX OK" : "GPS SEARCHING",
               relayConnected ? "Relay connected" : "Relay offline");
  }
}
