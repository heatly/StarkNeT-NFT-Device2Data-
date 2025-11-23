// Arduino code for ESP8266 with MQ135 sensor
// Connect MQ135 analog output to A0
// This code reads the sensor value and sends it over serial every second

void setup() {
  Serial.begin(115200); // Match the baud rate in .env
  pinMode(A0, INPUT);
}

void loop() {
  int sensorValue = analogRead(A0);
  // MQ135 raw ADC value (0-1023)
  // You can calibrate for PPM if needed, but for NFT, raw data is fine
  Serial.println(sensorValue); // Sends value followed by newline
  delay(1000); // Send every second
}
