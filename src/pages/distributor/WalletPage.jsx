import DistributorNavbar from '@/components/distributor/DistributorNavbar';
import WalletManager from '@/components/wallet/WalletManager';

export default function DistributorWalletPage() {
    return <WalletManager navbar={<DistributorNavbar />} />;
}
