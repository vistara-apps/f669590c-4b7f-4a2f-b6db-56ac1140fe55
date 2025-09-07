import React from 'react';
import { Button } from '@/components/ui/Button';
import { useWallet } from '@/hooks';
import { WalletConnectVariant } from '@/types';
import { cn } from '@/utils';

interface WalletConnectButtonProps {
  variant?: WalletConnectVariant;
  className?: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export const WalletConnectButton: React.FC<WalletConnectButtonProps> = ({
  variant = 'disconnected',
  className,
  onConnect,
  onDisconnect,
}) => {
  const {
    address,
    isConnected,
    isConnecting,
    isCorrectNetwork,
    balance,
    connectWallet,
    disconnectWallet,
    switchToBaseNetwork,
    formatAddress,
  } = useWallet();

  const handleConnect = async () => {
    try {
      await connectWallet();
      onConnect?.();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    onDisconnect?.();
  };

  const handleSwitchNetwork = async () => {
    try {
      await switchToBaseNetwork();
    } catch (error) {
      console.error('Failed to switch network:', error);
    }
  };

  // Not connected state
  if (!isConnected) {
    return (
      <Button
        onClick={handleConnect}
        loading={isConnecting}
        className={cn('min-w-[140px]', className)}
      >
        {isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </Button>
    );
  }

  // Wrong network state
  if (!isCorrectNetwork) {
    return (
      <Button
        onClick={handleSwitchNetwork}
        variant="destructive"
        className={cn('min-w-[140px]', className)}
      >
        Switch to Base
      </Button>
    );
  }

  // Connected state
  if (variant === 'connected') {
    return (
      <div className={cn('flex items-center space-x-3', className)}>
        {/* Balance Display */}
        <div className="hidden sm:flex flex-col items-end">
          <div className="text-sm font-medium text-text">
            {balance ? `${parseFloat(balance).toFixed(4)} ETH` : '0.0000 ETH'}
          </div>
          <div className="text-xs text-textSubtle">
            {formatAddress(address)}
          </div>
        </div>

        {/* Wallet Avatar */}
        <div className="flex items-center space-x-2 rounded-lg bg-surface px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-sm font-medium text-white">
              {address ? address.slice(2, 4).toUpperCase() : '??'}
            </span>
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-medium text-text">
              {formatAddress(address)}
            </div>
            <div className="text-xs text-textSubtle">Base Network</div>
          </div>
        </div>

        {/* Disconnect Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleDisconnect}
          className="hidden sm:inline-flex"
        >
          Disconnect
        </Button>
      </div>
    );
  }

  // Simple connected button
  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <div className="flex items-center space-x-2 rounded-lg bg-surface px-3 py-2">
        <div className="h-6 w-6 rounded-full bg-accent"></div>
        <span className="text-sm font-medium text-text">
          {formatAddress(address)}
        </span>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDisconnect}
        className="text-textSubtle hover:text-text"
      >
        ×
      </Button>
    </div>
  );
};
