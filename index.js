require('dotenv').config();
const { SerialPort } = require('serialport');
const axios = require('axios');

async function uploadToIPFS(data) {
  try {
    const response = await axios.post('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      pinataContent: data
    }, {
      headers: {
        'pinata_api_key': process.env.PINATA_API_KEY,
        'pinata_secret_api_key': process.env.PINATA_SECRET
      }
    });
    return response.data.IpfsHash;
  } catch (error) {
    console.error('IPFS upload error:', error.response?.data || error.message);
    throw error;
  }
}
const { Account, Contract, Provider } = require('starknet');
const fs = require('fs');

const contractAddress = fs.readFileSync('contract_address.txt', 'utf8').trim();

const port = new SerialPort({
  path: process.env.SERIAL_PORT,
  baudRate: parseInt(process.env.BAUD_RATE),
});

let dataBuffer = '';

port.on('error', (err) => {
  console.error('Serial port error:', err.message);
  console.log('Please ensure the serial device is connected to', process.env.SERIAL_PORT);
  // Optionally exit or continue
  // process.exit(1);
});

port.on('data', (data) => {
  dataBuffer += data.toString();
  if (dataBuffer.includes('\n')) {
    const message = dataBuffer.trim();
    dataBuffer = '';
    processData(message);
  }
});

async function processData(data) {
  try {
    console.log('Received data:', data);

    // Upload data to IPFS
    const ipfsHash = await uploadToIPFS({ sensor: 'MQ135', value: data });
    console.log('Data uploaded to IPFS:', ipfsHash);

    // Create metadata
    const metadata = {
      name: 'MQ135 Sensor NFT',
      description: 'NFT created from MQ135 air quality sensor data',
      image: `ipfs://${ipfsHash}`,
      attributes: [
        {
          trait_type: 'Sensor',
          value: 'MQ135'
        },
        {
          trait_type: 'Raw Value',
          value: data
        }
      ]
    };
    const metaHash = await uploadToIPFS(metadata);
    console.log('Metadata uploaded to IPFS:', metaHash);

    // Mint NFT
    await mintNFT(`ipfs://${metaHash}`);
  } catch (error) {
    console.error('Error processing data:', error.message);
  }
}

async function mintNFT(tokenURI) {
  try {
    const provider = new Provider({ rpc: { nodeUrl: process.env.STARKNET_RPC_URL } });
    const account = new Account(provider, process.env.STARKNET_ACCOUNT_ADDRESS, process.env.STARKNET_PRIVATE_KEY);

    const contract = new Contract(abi, contractAddress, provider);
    contract.connect(account);

    const tokenId = Date.now(); // Simple token ID
    const tx = await contract.mint(account.address, tokenId, tokenURI);
    await provider.waitForTransaction(tx.transaction_hash);
    console.log('NFT minted:', tx.transaction_hash);
  } catch (error) {
    console.error('Error minting NFT:', error.message);
  }
}

// Placeholder ABI - replace with actual ABI from compiled contract
const abi = [
  {
    "name": "mint",
    "type": "function",
    "inputs": [
      { "name": "to", "type": "core::starknet::contract_address::ContractAddress" },
      { "name": "token_id", "type": "core::integer::u256" },
      { "name": "token_uri", "type": "core::byte_array::ByteArray" }
    ],
    "outputs": [],
    "state_mutability": "external"
  }
];

console.log('Listening for serial data...');
