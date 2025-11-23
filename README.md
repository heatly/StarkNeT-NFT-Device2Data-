# Serial to NFT Minter

This project reads air quality data from an MQ135 sensor via ESP8266 over serial, uploads it to IPFS via Pinata, and mints an NFT on StarkNet.

## Setup

1. Install dependencies: `npm install`
2. Configure environment variables in `.env` (already set).
3. Deploy the StarkNet contract:
   - Install Scarb (StarkNet compiler) if not installed.
   - In `contracts/` directory: `scarb build`
   - Deploy the compiled contract to StarkNet Goerli testnet.
   - Update `index.js` with the deployed contract address and ABI.

## Usage

Run `npm start` to start listening for serial data. When data is received (expecting newline-terminated messages), it will process and mint an NFT.

## Arduino Code for ESP8266 with MQ135

Upload the provided `arduino_mq135.ino` code to your ESP8266 using Arduino IDE (select ESP8266 board).

- Connect MQ135 sensor analog output to A0 pin on ESP8266.
- Power the sensor appropriately (5V or 3.3V depending on sensor).
- Connect ESP8266 to PC via USB (it will appear as a COM port).
- Update `.env` SERIAL_PORT if needed.

The ESP8266 will send sensor readings every second, triggering NFT minting.

## Contract

The NFT contract is a basic ERC721 implementation in Cairo. It includes minting with token URI.
