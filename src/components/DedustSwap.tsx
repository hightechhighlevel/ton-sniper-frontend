import { Address, toNano, SenderArguments, TonClient4 } from '@ton/ton';
import {
  Asset,
  Factory,
  JettonRoot,
  MAINNET_FACTORY_ADDR,
  Pool,
  PoolType,
  VaultNative,
  ReadinessStatus,
  VaultJetton,
} from '@dedust/sdk';
import { useTonConnectUI } from '@tonconnect/ui-react';

const tonClient = new TonClient4({
  endpoint: 'https://mainnet-v4.tonhubapi.com',
});

function DedustSwap() {
  const [tonConnectUI] = useTonConnectUI();

  const handleDedustSwap = async () => {
    try {
      if (!tonConnectUI) {
        return;
      }
      const sender: Sender = {
        address: tonConnectUI.account,
        send(args: SenderArguments) {
          tonConnectUI.sendTransaction({
            validUntil: +new Date() / 1000 + 300,
            messages: [
              {
                address: args.to.toString(),
                amount: args.value.toString(),
                payload: args.body?.toBoc()?.toString('base64'),
                // stateInit: args.init?.toBoc()?.toString('base64'),
              },
            ],
          });
        },
      };
      const factory = tonClient.open(
        Factory.createFromAddress(MAINNET_FACTORY_ADDR)
      );
      //** Swapping native coin */
      const tonVault = tonClient.open(await factory.getNativeVault());
      const SCALE_ADDRESS = Address.parse(
        'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE'
      );
      const TON = Asset.native();
      const SCALE = Asset.jetton(SCALE_ADDRESS);

      const pool = tonClient.open(
        await factory.getPool(PoolType.VOLATILE, [TON, SCALE])
      );
      // Check if pool exists:
      if ((await pool.getReadinessStatus()) !== ReadinessStatus.READY) {
        throw new Error('Pool (TON, SCALE) does not exist.');
      }

      // Check if vault exits:
      if ((await tonVault.getReadinessStatus()) !== ReadinessStatus.READY) {
        throw new Error('Vault (TON) does not exist.');
      }
      const amountIn = toNano('1'); // 1 TON
      await tonVault.sendSwap(sender, {
        poolAddress: pool.address,
        amount: amountIn,
        gasAmount: toNano('0.25'),
      });

      //** Swapping jettons */
      // const SCALE_ADDRESS = Address.parse(
      //   'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE'
      // );
      // const USDT_ADDRESS = Address.parse(
      //   'EQBynBO23ywHy_CgarY9NK9FTz0yDsG82PtcbSTQgGoXwiuA'
      // );
      // const scaleVault = tonClient.open(
      //   await factory.getJettonVault(SCALE_ADDRESS)
      // );
      // const scaleRoot = tonClient.open(
      //   JettonRoot.createFromAddress(SCALE_ADDRESS)
      // );
      // console.log('sender.address: =>>>>>>>>>', sender);
      // const scaleWallet = tonClient.open(
      //   await scaleRoot.getWallet(Address.parse(sender.address.address))
      // );
      // const SCALE = Asset.jetton(SCALE_ADDRESS);
      // const USDT = Asset.jetton(USDT_ADDRESS);
      // const pool = tonClient.open(
      //   await factory.getPool(PoolType.VOLATILE, [SCALE, USDT])
      // );
      // // Check if pool exists:
      // if ((await pool.getReadinessStatus()) !== ReadinessStatus.READY) {
      //   throw new Error('Pool (TON, SCALE) does not exist.');
      // }

      // // Check if vault exits:
      // if ((await scaleVault.getReadinessStatus()) !== ReadinessStatus.READY) {
      //   throw new Error('Vault (TON) does not exist.');
      // }
      // const amountIn = toNano('1'); // 1 SCALE
      // await scaleWallet.sendTransfer(sender, toNano('0.3'), {
      //   amount: amountIn,
      //   destination: scaleVault.address,
      //   responseAddress: Address.parse(sender.address.address), // return gas to user
      //   forwardAmount: toNano('0.25'),
      //   forwardPayload: VaultJetton.createSwapPayload({
      //     poolAddress: pool.address,
      //   }),
      // });

      //** Swapping ton to jetton with Slippage */
      // const SCALE_ADDR = Address.parse(
      //   'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE'
      // );
      // console.log('SCALE_ADDR: ', SCALE_ADDR);
      // const factory = tonClient.open(
      //   Factory.createFromAddress(MAINNET_FACTORY_ADDR)
      // );
      // console.log('factory: ', factory);
      // const scale = tonClient.open(JettonRoot.createFromAddress(SCALE_ADDR));
      // console.log('scale: ', scale);
      // const pool = tonClient.open(
      //   Pool.createFromAddress(
      //     await factory.getPoolAddress({
      //       poolType: PoolType.VOLATILE,
      //       assets: [Asset.native(), Asset.jetton(scale.address)],
      //     })
      //   )
      // );
      // console.log('pool: ', pool);
      // const nativeVault = tonClient.open(
      //   VaultNative.createFromAddress(
      //     await factory.getVaultAddress(Asset.native())
      //   )
      // );
      // console.log('nativeVault: ', nativeVault);
      // const lastBlock = await tonClient.getLastBlock();
      // console.log('lastBlock: ', lastBlock);
      // const poolState = await tonClient.getAccountLite(
      //   lastBlock.last.seqno,
      //   pool.address
      // );
      // console.log('poolState: ', poolState);
      // if (poolState.account.state.type !== 'active') {
      //   throw new Error('Pool is not exist.');
      // }
      // const vaultState = await tonClient.getAccountLite(
      //   lastBlock.last.seqno,
      //   nativeVault.address
      // );
      // console.log('vaultState: ', vaultState);
      // if (vaultState.account.state.type !== 'active') {
      //   throw new Error('Native Vault is not exist.');
      // }
      // const amountIn = toNano('0.5'); // 1 TON
      // console.log('amountIn: ', amountIn);
      // const { amountOut: expectedAmountOut } = await pool.getEstimatedSwapOut({
      //   assetIn: Asset.native(),
      //   amountIn,
      // });
      // const minAmountOut = (expectedAmountOut * 99n) / 100n;
      // console.log('minAmountOut: ', minAmountOut);
      // await nativeVault.sendSwap(sender, {
      //   poolAddress: pool.address,
      //   amount: amountIn,
      //   limit: minAmountOut,
      //   gasAmount: toNano('0.25'),
      // });
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div>
      <button onClick={handleDedustSwap}>Dedust Swap</button>
    </div>
  );
}

export default DedustSwap;
