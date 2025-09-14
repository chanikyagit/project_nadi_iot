#include <WiFi.h>
#include <HTTPClient.h>
#include <PulseOximeter.h>
#include <Wire.h>
#include <Adafruit_MLX90614.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASS";
const char* SERVER_BASE = "http://192.168.1.100:5000";
const char* DEVICE_TOKEN = "YOUR_DEVICE_TOKEN";

PulseOximeter pox;
Adafruit_MLX90614 mlx = Adafruit_MLX90614();

const unsigned long SEND_INTERVAL_MS = 10000;
unsigned long lastSend = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!mlx.begin()) {
    Serial.println("MLX90614 error");
  }
  if (!pox.begin()) {
    Serial.println("PulseOximeter error");
  }
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
}

void sendData(int hr, int spo2, float tempC) {
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient http;
  String url = String(SERVER_BASE) + "/api/device/data";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", String("Bearer ") + DEVICE_TOKEN);

  String body = "{";
  body += "\"deviceId\":\"esp32-watch-001\",";
  body += "\"timestamp\":" + String(millis()) + ",";
  body += "\"sensors\":{";
  body += "\"heart_rate\":" + String(hr) + ",";
  body += "\"spo2\":" + String(spo2) + ",";
  body += "\"temperature_c\":" + String(tempC,2);
  body += "}}";

  int code = http.POST(body);
  if (code > 0) {
    Serial.printf("Posted code: %d\n", code);
  } else {
    Serial.printf("Error posting: %d\n", code);
  }
  http.end();
}

void loop() {
  pox.update();
  int hr = pox.getHeartRate();
  int spo2 = pox.getSpO2();
  float tempC = mlx.readObjectTempC();
  unsigned long now = millis();
  static unsigned long lastSend = 0;
  if (now - lastSend > SEND_INTERVAL_MS) {
    sendData(hr, spo2, tempC);
    lastSend = now;
  }
}
