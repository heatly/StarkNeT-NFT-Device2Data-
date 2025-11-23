require('dotenv').config();
const { Account, Contract, Provider } = require('starknet');
const fs = require('fs');

async function deploy() {
  const provider = new Provider({ rpc: { nodeUrl: process.env.STARKNET_RPC_URL } });
  const account = new Account(provider, process.env.STARKNET_ACCOUNT_ADDRESS, process.env.STARKNET_PRIVATE_KEY);

  const sierra = fs.readFileSync('contracts/target/dev/nft_contract_ERC721.contract_class.json', 'utf8');
  const contractArtifact = JSON.parse(sierra);

  console.log('Declaring contract...');
  const declareTx = await account.declare({ contract: contractArtifact });
  await provider.waitForTransaction(declareTx.transaction_hash);
  console.log('Declared class hash:', declareTx.class_hash);

  console.log('Deploying contract...');
  const deployTx = await account.deploy({
    classHash: declareTx.class_hash,
    constructorCalldata: ["SerialNFT", "SNFT"]
  });
  await provider.waitForTransaction(deployTx.transaction_hash);
  console.log('Deployed contract address:', deployTx.contract_address);

  // Save the address to a file or something
  fs.writeFileSync('contract_address.txt', deployTx.contract_address);
}

deploy().catch(console.error);
