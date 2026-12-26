import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import WalletManager from '@/components/wallet/WalletManager';

export default function WholesalerWalletPage() {
    return <WalletManager navbar={<WholesalerNavbar />} />;
}
