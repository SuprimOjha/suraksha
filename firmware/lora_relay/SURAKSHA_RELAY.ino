#include <SPI.h>
#include <LoRa.h>
#include <ArduinoJson.h>
#define LORA_SS 5
#define LORA_RST 14
#define LORA_DIO0 2
#define LORA_SCK 18
#define LORA_MISO 19
#define LORA_MOSI 23
#define LORA_FREQ 433E6
void setup() {
  Serial.begin(115200);
  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  if (!LoRa.begin(LORA_FREQ)) { Serial.println("{\"type\":\"relay_error\",\"message\":\"LoRa init failed\"}"); while (true) delay(1000); }
  LoRa.setSyncWord(0x12); LoRa.setSpreadingFactor(7); LoRa.setSignalBandwidth(125E3);
  LoRa.setCodingRate4(5); LoRa.enableCrc();
  Serial.println("{\"type\":\"relay_ready\",\"device_id\":\"SURAKSHA-RELAY-01\"}");
}
void loop() {
  const int packetSize = LoRa.parsePacket();
  if (!packetSize) return;
  String packet;
  while (LoRa.available()) packet += (char)LoRa.read();
  StaticJsonDocument<240> doc;
  if (deserializeJson(doc, packet)) { Serial.println("{\"type\":\"relay_error\",\"message\":\"invalid_packet\"}"); return; }
  const char* eventName = doc["event"] | "";
  const char* deviceId = doc["device_id"] | "";
  if (strcmp(eventName, "sos") != 0 && strcmp(eventName, "heartbeat") != 0) return;
  doc["type"] = strcmp(eventName, "sos") == 0 ? "sos" : "heartbeat";
  doc["relay_id"] = "SURAKSHA-RELAY-01";
  doc["rssi"] = LoRa.packetRssi();
  doc["snr"] = LoRa.packetSnr();
  serializeJson(doc, Serial);
  Serial.println();
}
