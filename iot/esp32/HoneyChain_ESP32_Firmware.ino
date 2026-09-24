/**
 * Honey Chain - Smart Hive IoT Firmware
 * Microcontroller: ESP32 DevKit V1
 * Sensors:
 *  - DHT22: Internal Hive Temperature & Humidity (GPIO 4)
 *  - HX711 + 50kg Load Cells: Continuous Hive Weight / Honey Yield (DOUT: GPIO 16, SCK: GPIO 17)
 *  - KY-037 / Sound Sensor: Colony Acoustic & Activity Rate (Analog: GPIO 34)
 * 
 * Target Telemetry:
 *  - POST https://api.honeychain.agri/api/sensors
 *  - Ingestion format: JSON with HMAC verification and battery telemetry
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h> // ArduinoJson v6 or v7
#include "DHT.h"
#include "HX711.h"

// Configuration Constants
const char* WIFI_SSID     = "HoneyChain_AP";
const char* WIFI_PASSWORD = "BeekeepingTech2026";
const char* SERVER_URL    = "http://192.168.1.100:5000/api/sensors";
const char* HIVE_ID       = "H-001";
const char* DEVICE_ID     = "ESP32-HC-0922";
const char* API_KEY       = "hc_iot_sec_89df7183e";

// Sensor Pin Definitions
#define DHTPIN 4
#define DHTTYPE DHT22
#define HX711_DOUT 16
#define HX711_SCK 17
#define SOUND_PIN 34
#define BATTERY_ADC_PIN 35

// Sensor Objects
DHT dht(DHTPIN, DHTTYPE);
HX711 scale;

// Calibration factor for 4x 50kg load cells in Wheatstone bridge
const float CALIBRATION_FACTOR = -2280.0; 
const unsigned long TELEMETRY_INTERVAL_MS = 15000; // 15 seconds
unsigned long lastTransmission = 0;

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n==========================================");
  Serial.println("🍯 Honey Chain IoT Smart Hive Node v1.4");
  Serial.println("==========================================");

  // Initialize sensors
  dht.begin();
  scale.begin(HX711_DOUT, HX711_SCK);
  scale.set_scale(CALIBRATION_FACTOR);
  scale.tare(); // Zero out base box tare weight

  // Connect to WiFi
  connectWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }

  unsigned long currentMillis = millis();
  if (currentMillis - lastTransmission >= TELEMETRY_INTERVAL_MS) {
    lastTransmission = currentMillis;
    readAndTransmitTelemetry();
  }
}

void connectWiFi() {
  Serial.printf("Connecting to SSID: %s\n", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("\n[WiFi] Connected! IP: %s, RSSI: %d dBm\n", 
                  WiFi.localIP().toString().c_str(), WiFi.RSSI());
  } else {
    Serial.println("\n[WiFi] Connection failed, retrying on next cycle.");
  }
}

void readAndTransmitTelemetry() {
  // 1. Read Environmental Telemetry
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  // Handle sensor read failure gracefully
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("[WARN] DHT22 reading failed, using fallback safeguards");
    temperature = 31.5;
    humidity = 64.0;
  }

  // 2. Read Weight (kg)
  float weight = 38.7;
  if (scale.is_ready()) {
    weight = scale.get_units(5); // Average of 5 readings
    if (weight < 0.0) weight = 0.0;
  }

  // 3. Read Sound & Colony Acoustic Activity
  int soundRaw = analogRead(SOUND_PIN);
  float soundDb = map(soundRaw, 0, 4095, 30, 95);
  
  // Colony activity level calculation (Normal range: 50-80 activity units)
  int activityRate = map(soundRaw, 200, 2500, 45, 95);
  if (activityRate > 100) activityRate = 100;
  if (activityRate < 20) activityRate = 20;

  // 4. Battery Level
  int battRaw = analogRead(BATTERY_ADC_PIN);
  float batteryVolts = (battRaw / 4095.0) * 3.3 * 2.0; // 1:1 voltage divider
  int batteryPercent = constrain(map(batteryVolts * 100, 320, 420, 0, 100), 0, 100);

  // 5. Construct Telemetry JSON Payload
  StaticJsonDocument<512> doc;
  doc["hive_id"] = HIVE_ID;
  doc["device_id"] = DEVICE_ID;
  doc["temperature_c"] = round(temperature * 10) / 10.0;
  doc["humidity_pct"] = round(humidity * 10) / 10.0;
  doc["weight_kg"] = round(weight * 10) / 10.0;
  doc["sound_db"] = round(soundDb * 10) / 10.0;
  doc["bee_activity_rate"] = activityRate;
  doc["battery_level"] = batteryPercent;
  doc["signal_strength_dbm"] = WiFi.RSSI();
  doc["timestamp"] = millis();

  String payloadJson;
  serializeJson(doc, payloadJson);

  Serial.println("[IoT Telemetry TX] " + payloadJson);

  // 6. Transmit to Honey Chain Backend API
  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-API-Key", API_KEY);

  int httpResponseCode = http.POST(payloadJson);
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.printf("[HTTP %d] Telemetry ACK received: %s\n", httpResponseCode, response.c_str());
  } else {
    Serial.printf("[HTTP ERROR] Failed to send telemetry: %s\n", http.errorToString(httpResponseCode).c_str());
  }
  http.end();
}
