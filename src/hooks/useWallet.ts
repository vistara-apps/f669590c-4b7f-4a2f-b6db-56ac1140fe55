import { useEffect, useCallback } from 'react';
import { useWalletStore } from '@/store';
import { createWalletClientFromWindow, web3Utils } from '@/lib/web3';
import { config } from '@/lib/config';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const useWallet = () => {
  const {
    address,
    isConnected,
    isConnecting,
    chainId,
    balance,
    setAddress,
    setConnected,
    setConnecting,
    setChainId,
    setBalance,
    connect,
    disconnect,
  } = useWalletStore();

  // Check if wallet is already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          });
          
          if (accounts.length > 0) {
            const chainId = await window.ethereum.request({
              method: 'eth_chainId',
            });
            
            connect(accounts[0], parseInt(chainId, 16));
            await updateBalance(accounts[0]);
          }
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    };

    checkConnection();
  }, [connect]);

  // Listen for account changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnect();
        } else {
          setAddress(accounts[0]);
          updateBalance(accounts[0]);
        }
      };

      const handleChainChanged = (chainId: string) => {
        setChainId(parseInt(chainId, 16));
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [setAddress, setChainId, disconnect]);

  const updateBalance = useCallback(async (walletAddress: string) => {
    try {
      const balance = await web3Utils.getBalance(walletAddress);
      setBalance(balance);
    } catch (error) {
      console.error('Error updating balance:', error);
    }
  }, [setBalance]);

  const connectWallet = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask is not installed');
    }

    setConnecting(true);

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }

      // Get chain ID
      const chainId = await window.ethereum.request({
        method: 'eth_chainId',
      });

      const chainIdNumber = parseInt(chainId, 16);

      // Check if we're on the correct network
      if (chainIdNumber !== config.baseChainId) {
        await switchToBaseNetwork();
      }

      connect(accounts[0], chainIdNumber);
      await updateBalance(accounts[0]);
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setConnecting(false);
      throw error;
    }
  }, [connect, setConnecting, updateBalance]);

  const switchToBaseNetwork = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask is not installed');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${config.baseChainId.toString(16)}` }],
      });
    } catch (switchError: any) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: `0x${config.baseChainId.toString(16)}`,
                chainName: 'Base',
                nativeCurrency: {
                  name: 'Ethereum',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: [config.baseRpcUrl],
                blockExplorerUrls: ['https://basescan.org'],
              },
            ],
          });
        } catch (addError) {
          console.error('Error adding Base network:', addError);
          throw addError;
        }
      } else {
        console.error('Error switching to Base network:', switchError);
        throw switchError;
      }
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    disconnect();
  }, [disconnect]);

  const isCorrectNetwork = chainId === config.baseChainId;

  const walletClient = createWalletClientFromWindow();

  return {
    // State
    address,
    isConnected,
    isConnecting,
    chainId,
    balance,
    isCorrectNetwork,
    walletClient,

    // Actions
    connectWallet,
    disconnectWallet,
    switchToBaseNetwork,
    updateBalance: () => address && updateBalance(address),

    // Utilities
    formatAddress: (addr?: string) => web3Utils.formatAddress(addr || address || ''),
    isValidAddress: web3Utils.isValidAddress,
  };
};
