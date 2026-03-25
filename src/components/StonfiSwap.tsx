import { useEffect, useState } from 'react';
import { useTonConnectUI } from '@tonconnect/ui-react';
import TonWeb from 'tonweb';
import { DEX, pTON } from '@ston-fi/sdk';
import { StonApiClient } from '@ston-fi/api';

const router = new DEX.v1.Router({
  tonApiClient: new TonWeb.HttpProvider(), // contracts on chain calls will use TON API
  stonApiClient: new StonApiClient(), // data fetching required for tx creation will use STON API
});

function StonfiSwap() {
  const [tonConnectUI] = useTonConnectUI();

  const [transaction, setTransaction] = useState<any>({});

  useEffect(() => {
    async function init() {
      // Swap TON to jetton
      const txParams = await router.buildSwapTonToJettonTxParams({
        userWalletAddress: 'UQDJNqhcUuLKTHYbX5kmeE1X4IixRPBZjl6nlqlDhOZ3s4Yi', // ! replace with your address
        proxyTonAddress: pTON.v1.address,
        offerAmount: new TonWeb.utils.BN('100000000'), // 0.1 TON
        askJettonAddress: 'EQA2kCVNwVsil2EM2mB0SkXytxCqQjS4mttjDpnXmwG9T6bO', // STON
        minAskAmount: new TonWeb.utils.BN('1'),
        queryId: 12345,
      });
      // Swap jetton to jetton
      // const txParams = await router.buildSwapJettonToJettonTxParams({
      //   userWalletAddress: 'UQDJNqhcUuLKTHYbX5kmeE1X4IixRPBZjl6nlqlDhOZ3s4Yi', // ! replace with your address
      //   offerJettonAddress: 'EQA2kCVNwVsil2EM2mB0SkXytxCqQjS4mttjDpnXmwG9T6bO', // STON
      //   offerAmount: new TonWeb.utils.BN('100000000'), // 0.1 TON
      //   askJettonAddress: 'EQBX6K9aXVl3nXINCyPPL86C4ONVmQ8vK360u6dykFKXpHCa', // GEMSTON
      //   minAskAmount: new TonWeb.utils.BN('1'),
      //   queryId: 12345,
      // });
      // Swap jetton to TON
      // const txParams = await router.buildSwapJettonToTonTxParams({
      //   userWalletAddress: 'UQDJNqhcUuLKTHYbX5kmeE1X4IixRPBZjl6nlqlDhOZ3s4Yi', // ! replace with your address
      //   offerJettonAddress: 'EQBX6K9aXVl3nXINCyPPL86C4ONVmQ8vK360u6dykFKXpHCa', // GEMSTON
      //   offerAmount: new TonWeb.utils.BN('100000000'), // 0.1 TON
      //   proxyTonAddress: pTON.v1.address,
      //   minAskAmount: new TonWeb.utils.BN('1'),
      //   queryId: 12345,
      // });
      const tx = {
        validUntil: Date.now() + 1000000,
        messages: [
          {
            address: txParams.to.toString(true, true, true),
            amount: txParams.gasAmount.toString(),
            payload: TonWeb.utils.bytesToBase64(await txParams.payload.toBoc()),
          },
        ],
      };
      setTransaction(tx);
    }
    init();
  }, []);

  return (
    <div>
      <button
        onClick={() => {
          if (!tonConnectUI) {
            return;
          }
          if (!transaction || Object.keys(transaction).length === 0) {
            return;
          } else {
            tonConnectUI.sendTransaction(transaction);
          }
        }}
      >
        Stonfi Swap
      </button>
    </div>
  );
}

export default StonfiSwap;
