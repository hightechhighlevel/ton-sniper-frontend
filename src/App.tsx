import React, { useState, useEffect } from 'react';
// import { TonConnectButton } from '@tonconnect/ui-react';

// import StonfiSwap from './components/StonfiSwap';
// import DedustSwap from './components/DedustSwap';
import useSocket from './hooks/useSocket';
import './App.css';

interface BotStatus {
  stonfi: { running: boolean; pools: number };
  dedust: { running: boolean; pools: number };
  totalTrades: number;
  successfulTrades: number;
  successRate: number;
}

interface LogEntry {
  id: number;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

interface SnippingHistory {
  id: number;
  timestamp: string;
  platform: string;
  poolAddress: string;
  poolName: string;
  action: string;
  success: boolean;
  details: any;
}

interface JstonHistory {
  id: number;
  timestamp: string;
  platform: string;
  poolAddress: string;
  poolName: string;
  price: number;
  volume: number;
  token0: any;
  token1: any;
}

function App() {
  const { socket } = useSocket();
  const [activeTab, setActiveTab] = useState(0);
  const [botStatus, setBotStatus] = useState<BotStatus>({
    stonfi: { running: false, pools: 0 },
    dedust: { running: false, pools: 0 },
    totalTrades: 0,
    successfulTrades: 0,
    successRate: 0
  });
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const [newPools, setNewPools] = useState<any[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [snippingHistory, setSnippingHistory] = useState<SnippingHistory[]>([]);
  const [jstonHistory, setJstonHistory] = useState<JstonHistory[]>([]);
  const [showLogs, setShowLogs] = useState(true);
  const [showHistory, setShowHistory] = useState(true);
  const [showJston, setShowJston] = useState(true);

  useEffect(() => {
    if (!socket) return;

    // Connection status
    socket.on('connect', () => {
      console.log('🟢 Connected to backend');
      setConnectionStatus('Connected');
    });

    socket.on('disconnect', () => {
      console.log('🔴 Disconnected from backend');
      setConnectionStatus('Disconnected');
    });

    // Bot status updates
    socket.on('bot-status', (status: BotStatus) => {
      console.log('📊 Bot status received:', status);
      setBotStatus(status);
    });

    // New pools detected
    socket.on('new-pool', (data: { platform: string; pools: any[] }) => {
      console.log('🆕 New pools detected:', data);
      setNewPools(prev => [...data.pools, ...prev].slice(0, 10)); // Keep last 10
    });

    // New logs
    socket.on('new-log', (logEntry: LogEntry) => {
      setLogs(prev => [logEntry, ...prev].slice(0, 100)); // Keep last 100 logs
    });

    // Initial logs
    socket.on('logs', (initialLogs: LogEntry[]) => {
      setLogs(initialLogs);
    });

    // Snipping history
    socket.on('snipping-history', (historyEntry: SnippingHistory) => {
      setSnippingHistory(prev => [historyEntry, ...prev].slice(0, 50));
    });

    socket.on('snipping-history-all', (history: SnippingHistory[]) => {
      setSnippingHistory(history);
    });

    // JSTON history
    socket.on('jston-history', (jstonEntry: JstonHistory) => {
      setJstonHistory(prev => [jstonEntry, ...prev].slice(0, 30));
    });

    socket.on('jston-history-all', (history: JstonHistory[]) => {
      setJstonHistory(history);
    });

    // Trade updates
    socket.on('trade-update', (tradeData: any) => {
      console.log('💰 Trade update:', tradeData);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('bot-status');
      socket.off('new-pool');
      socket.off('new-log');
      socket.off('logs');
      socket.off('snipping-history');
      socket.off('snipping-history-all');
      socket.off('jston-history');
      socket.off('jston-history-all');
      socket.off('trade-update');
    };
  }, [socket]);

  // Control functions
  const startStonfi = () => {
    if (socket) {
      socket.emit('start-stonfi');
    }
  };

  const stopStonfi = () => {
    if (socket) {
      socket.emit('stop-stonfi');
    }
  };

  const startDedust = () => {
    if (socket) {
      socket.emit('start-dedust');
    }
  };

  const stopDedust = () => {
    if (socket) {
      socket.emit('stop-dedust');
    }
  };

  const clearLogs = () => {
    if (socket) {
      socket.emit('clear-logs');
    }
  };

  const clearHistory = () => {
    if (socket) {
      socket.emit('clear-history');
    }
  };

  const getLogTypeColor = (type: string) => {
    switch (type) {
      case 'success': return '#00ff00';
      case 'error': return '#ff0000';
      case 'warning': return '#ffc107';
      default: return '#646cff';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatAddress = (address: string) => {
    return address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Unknown';
  };

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: 'transparent'
    }}>
      {/* Header */}
      <header style={{ 
        backgroundColor: 'rgba(26, 26, 26, 0.95)', 
        padding: '15px 30px', 
        borderBottom: '2px solid #646cff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 2px 20px rgba(100, 108, 255, 0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <h1 style={{ 
            margin: 0, 
            fontSize: '2.2rem', 
            fontWeight: 'bold',
            color: '#ffffff',
            textShadow: '0 0 10px rgba(100, 108, 255, 0.5)'
          }}>
            🚀 TON Sniper Bot
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ 
            padding: '8px 16px', 
            backgroundColor: connectionStatus === 'Connected' ? 'rgba(0, 255, 0, 0.1)' : 'rgba(255, 0, 0, 0.1)', 
            borderRadius: '20px',
            border: connectionStatus === 'Connected' ? '1px solid #00ff00' : '1px solid #ff0000',
            fontSize: '14px',
            color: connectionStatus === 'Connected' ? '#00ff00' : '#ff0000'
          }}>
            Status: {connectionStatus}
          </div>
          {/* <TonConnectButton /> */}
        </div>
      </header>

      {/* Main Content */}
      <main style={{ 
        flex: 1, 
        display: 'flex', 
        padding: '20px',
        gap: '20px',
        overflow: 'hidden'
      }}>
        {/* Left Panel - Controls */}
        <div style={{ 
          width: '350px',
          backgroundColor: 'rgba(26, 26, 26, 0.8)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #333',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <h2 style={{ 
            margin: '0 0 20px 0', 
            fontSize: '1.5rem', 
            color: '#ffffff',
            borderBottom: '2px solid #646cff',
            paddingBottom: '10px'
          }}>
            Trading Controls
          </h2>
          
          {/* Stonfi Controls */}
          <div style={{ 
            padding: '15px',
            backgroundColor: 'rgba(100, 108, 255, 0.05)',
            borderRadius: '8px',
            border: '1px solid rgba(100, 108, 255, 0.2)'
          }}>
            <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', color: '#646cff' }}>
              🏦 Stonfi Exchange
            </h3>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <button 
                onClick={startStonfi}
                disabled={botStatus.stonfi.running}
                style={{ 
                  flex: 1,
                  padding: '10px',
                  fontSize: '14px',
                  backgroundColor: botStatus.stonfi.running ? '#333' : '#00ff00',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: botStatus.stonfi.running ? 'not-allowed' : 'pointer',
                  opacity: botStatus.stonfi.running ? 0.5 : 1
                }}
              >
                {botStatus.stonfi.running ? 'Running' : 'Start'}
              </button>
              <button 
                onClick={stopStonfi}
                disabled={!botStatus.stonfi.running}
                style={{ 
                  flex: 1,
                  padding: '10px',
                  fontSize: '14px',
                  backgroundColor: !botStatus.stonfi.running ? '#333' : '#ff0000',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: !botStatus.stonfi.running ? 'not-allowed' : 'pointer',
                  opacity: !botStatus.stonfi.running ? 0.5 : 1
                }}
              >
                Stop
              </button>
            </div>
            <div style={{ fontSize: '12px', color: '#888' }}>
              Pools: {botStatus.stonfi.pools} | Status: {botStatus.stonfi.running ? '🟢 Active' : '🔴 Inactive'}
            </div>
          </div>

          {/* DeDust Controls */}
          <div style={{ 
            padding: '15px',
            backgroundColor: 'rgba(100, 108, 255, 0.05)',
            borderRadius: '8px',
            border: '1px solid rgba(100, 108, 255, 0.2)'
          }}>
            <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', color: '#646cff' }}>
              💎 DeDust Exchange
            </h3>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <button 
                onClick={startDedust}
                disabled={botStatus.dedust.running}
                style={{ 
                  flex: 1,
                  padding: '10px',
                  fontSize: '14px',
                  backgroundColor: botStatus.dedust.running ? '#333' : '#00ff00',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: botStatus.dedust.running ? 'not-allowed' : 'pointer',
                  opacity: botStatus.dedust.running ? 0.5 : 1
                }}
              >
                {botStatus.dedust.running ? 'Running' : 'Start'}
              </button>
              <button 
                onClick={stopDedust}
                disabled={!botStatus.dedust.running}
                style={{ 
                  flex: 1,
                  padding: '10px',
                  fontSize: '14px',
                  backgroundColor: !botStatus.dedust.running ? '#333' : '#ff0000',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: !botStatus.dedust.running ? 'not-allowed' : 'pointer',
                  opacity: !botStatus.dedust.running ? 0.5 : 1
                }}
              >
                Stop
              </button>
            </div>
            <div style={{ fontSize: '12px', color: '#888' }}>
              Pools: {botStatus.dedust.pools} | Status: {botStatus.dedust.running ? '🟢 Active' : '🔴 Inactive'}
            </div>
          </div>

          {/* Platform Selection */}
          <div style={{ 
            padding: '15px',
            backgroundColor: 'rgba(100, 108, 255, 0.05)',
            borderRadius: '8px',
            border: '1px solid rgba(100, 108, 255, 0.2)'
          }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem', color: '#646cff' }}>
              Current Platform
            </h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => setActiveTab(0)} 
                style={{ 
                  flex: 1,
                  padding: '8px 12px',
                  fontSize: '14px',
                  backgroundColor: activeTab === 0 ? '#646cff' : 'rgba(100, 108, 255, 0.1)',
                  color: '#ffffff',
                  border: activeTab === 0 ? '1px solid #646cff' : '1px solid #333',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                Stonfi
              </button>
              <button 
                onClick={() => setActiveTab(1)}
                style={{ 
                  flex: 1,
                  padding: '8px 12px',
                  fontSize: '14px',
                  backgroundColor: activeTab === 1 ? '#646cff' : 'rgba(100, 108, 255, 0.1)',
                  color: '#ffffff',
                  border: activeTab === 1 ? '1px solid #646cff' : '1px solid #333',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                DeDust
              </button>
            </div>
          </div>

          {/* New Pools Alert */}
          {newPools.length > 0 && (
            <div style={{ 
              padding: '15px',
              backgroundColor: 'rgba(255, 193, 7, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(255, 193, 7, 0.3)',
              animation: 'pulse 2s infinite'
            }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem', color: '#ffc107' }}>
                🆕 New Pools Detected!
              </h3>
              <p style={{ margin: 0, fontSize: '1rem', color: '#ffffff' }}>
                {newPools.length} new pools found
              </p>
            </div>
          )}
        </div>

        {/* Center Panel - Main Trading Area */}
        <div style={{ 
          flex: 1,
          backgroundColor: 'rgba(26, 26, 26, 0.8)',
          borderRadius: '12px',
          padding: '25px',
          border: '1px solid #333',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <h2 style={{ 
            margin: '0 0 20px 0', 
            fontSize: '1.8rem', 
            color: '#ffffff',
            borderBottom: '2px solid #646cff',
            paddingBottom: '10px'
          }}>
            {activeTab === 0 ? 'Stonfi Trading Interface' : 'DeDust Trading Interface'}
          </h2>
          
          <div style={{ 
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            {/* Platform Stats */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '15px',
              marginBottom: '20px'
            }}>
              <div style={{ 
                padding: '15px',
                backgroundColor: 'rgba(100, 108, 255, 0.05)',
                borderRadius: '8px',
                border: '1px solid rgba(100, 108, 255, 0.2)',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#646cff' }}>
                  Total Pools
                </h3>
                <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {activeTab === 0 ? botStatus.stonfi.pools : botStatus.dedust.pools}
                </p>
              </div>
              
              <div style={{ 
                padding: '15px',
                backgroundColor: 'rgba(100, 108, 255, 0.05)',
                borderRadius: '8px',
                border: '1px solid rgba(100, 108, 255, 0.2)',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#646cff' }}>
                  Monitoring Status
                </h3>
                <p style={{ 
                  margin: 0, 
                  fontSize: '1.5rem', 
                  fontWeight: 'bold', 
                  color: (activeTab === 0 ? botStatus.stonfi.running : botStatus.dedust.running) ? '#00ff00' : '#ff0000'
                }}>
                  {(activeTab === 0 ? botStatus.stonfi.running : botStatus.dedust.running) ? 'Active' : 'Inactive'}
                </p>
              </div>

              <div style={{ 
                padding: '15px',
                backgroundColor: 'rgba(100, 108, 255, 0.05)',
                borderRadius: '8px',
                border: '1px solid rgba(100, 108, 255, 0.2)',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#646cff' }}>
                  Success Rate
                </h3>
                <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {botStatus.successRate.toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Placeholder for trading components */}
            <div style={{ 
              flex: 1,
              backgroundColor: 'rgba(100, 108, 255, 0.05)',
              borderRadius: '8px',
              border: '2px dashed rgba(100, 108, 255, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.2rem',
              color: '#888'
            }}>
              {activeTab === 0 ? 'StonfiSwap Component' : 'DedustSwap Component'} - Coming Soon
            </div>
          </div>
        </div>

        {/* Right Panel - Market Data & Logs */}
        <div style={{ 
          width: '450px',
          backgroundColor: 'rgba(26, 26, 26, 0.8)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #333',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          overflow: 'hidden'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            borderBottom: '2px solid #646cff',
            paddingBottom: '10px'
          }}>
            <h2 style={{ 
              margin: 0, 
              fontSize: '1.5rem', 
              color: '#ffffff'
            }}>
              Market Data & History
            </h2>
            <div style={{ display: 'flex', gap: '5px' }}>
              <button 
                onClick={() => setShowLogs(!showLogs)}
                style={{ 
                  padding: '3px 8px',
                  fontSize: '10px',
                  backgroundColor: showLogs ? 'rgba(100, 108, 255, 0.2)' : 'rgba(100, 108, 255, 0.1)',
                  color: '#646cff',
                  border: '1px solid #646cff',
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
              >
                Logs
              </button>
              <button 
                onClick={() => setShowHistory(!showHistory)}
                style={{ 
                  padding: '3px 8px',
                  fontSize: '10px',
                  backgroundColor: showHistory ? 'rgba(100, 108, 255, 0.2)' : 'rgba(100, 108, 255, 0.1)',
                  color: '#646cff',
                  border: '1px solid #646cff',
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
              >
                History
              </button>
              <button 
                onClick={() => setShowJston(!showJston)}
                style={{ 
                  padding: '3px 8px',
                  fontSize: '10px',
                  backgroundColor: showJston ? 'rgba(255, 193, 7, 0.2)' : 'rgba(255, 193, 7, 0.1)',
                  color: '#ffc107',
                  border: '1px solid #ffc107',
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
              >
                JSTON
              </button>
            </div>
          </div>
          
          <div style={{ 
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
            overflow: 'hidden'
          }}>
            {/* Market Stats */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px'
            }}>
              <div style={{ 
                padding: '12px',
                backgroundColor: 'rgba(100, 108, 255, 0.05)',
                borderRadius: '6px',
                border: '1px solid rgba(100, 108, 255, 0.2)',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '0.8rem', color: '#646cff' }}>
                  Total Trades
                </h3>
                <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>
                  {botStatus.totalTrades}
                </p>
              </div>
              
              <div style={{ 
                padding: '12px',
                backgroundColor: 'rgba(100, 108, 255, 0.05)',
                borderRadius: '6px',
                border: '1px solid rgba(100, 108, 255, 0.2)',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '0.8rem', color: '#646cff' }}>
                  Successful
                </h3>
                <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>
                  {botStatus.successfulTrades}
                </p>
              </div>
            </div>

            {/* Tabbed Content */}
            <div style={{ 
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              overflow: 'hidden'
            }}>
              {/* Logs Section */}
              {showLogs && (
                <div style={{ 
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center'
                  }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', color: '#646cff' }}>
                      Live Logs
                    </h3>
                    <button 
                      onClick={clearLogs}
                      style={{ 
                        padding: '3px 8px',
                        fontSize: '10px',
                        backgroundColor: 'rgba(255, 0, 0, 0.1)',
                        color: '#ff0000',
                        border: '1px solid #ff0000',
                        borderRadius: '3px',
                        cursor: 'pointer'
                      }}
                    >
                      Clear
                    </button>
                  </div>
                  
                  <div style={{ 
                    flex: 1,
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '6px',
                    padding: '10px',
                    overflowY: 'auto',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }}>
                    {logs.length > 0 ? (
                      logs.map((log) => (
                        <div key={log.id} style={{ 
                          marginBottom: '5px',
                          padding: '5px',
                          backgroundColor: 'rgba(0, 0, 0, 0.2)',
                          borderRadius: '3px',
                          borderLeft: `3px solid ${getLogTypeColor(log.type)}`
                        }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            marginBottom: '2px'
                          }}>
                            <span style={{ color: getLogTypeColor(log.type), fontWeight: 'bold' }}>
                              [{log.type.toUpperCase()}]
                            </span>
                            <span style={{ color: '#888', fontSize: '10px' }}>
                              {formatTimestamp(log.timestamp)}
                            </span>
                          </div>
                          <div style={{ color: '#ffffff', wordBreak: 'break-word' }}>
                            {log.message}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ color: '#888', fontStyle: 'italic', textAlign: 'center' }}>
                        No logs yet...
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Snipping History Section */}
              {showHistory && (
                <div style={{ 
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center'
                  }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', color: '#646cff' }}>
                      Snipping History
                    </h3>
                    <button 
                      onClick={clearHistory}
                      style={{ 
                        padding: '3px 8px',
                        fontSize: '10px',
                        backgroundColor: 'rgba(255, 0, 0, 0.1)',
                        color: '#ff0000',
                        border: '1px solid #ff0000',
                        borderRadius: '3px',
                        cursor: 'pointer'
                      }}
                    >
                      Clear
                    </button>
                  </div>
                  
                  <div style={{ 
                    flex: 1,
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '6px',
                    padding: '10px',
                    overflowY: 'auto',
                    fontSize: '11px'
                  }}>
                    {snippingHistory.length > 0 ? (
                      snippingHistory.map((entry) => (
                        <div key={entry.id} style={{ 
                          marginBottom: '8px',
                          padding: '8px',
                          backgroundColor: 'rgba(0, 0, 0, 0.2)',
                          borderRadius: '4px',
                          borderLeft: `3px solid ${entry.success ? '#00ff00' : '#ff0000'}`
                        }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            marginBottom: '4px'
                          }}>
                            <span style={{ 
                              color: entry.success ? '#00ff00' : '#ff0000', 
                              fontWeight: 'bold',
                              fontSize: '12px'
                            }}>
                              {entry.action} - {entry.success ? 'SUCCESS' : 'FAILED'}
                            </span>
                            <span style={{ color: '#888', fontSize: '10px' }}>
                              {formatTimestamp(entry.timestamp)}
                            </span>
                          </div>
                          <div style={{ color: '#ffffff', fontSize: '11px' }}>
                            <div>Platform: {entry.platform.toUpperCase()}</div>
                            <div>Pool: {formatAddress(entry.poolAddress)}</div>
                            <div>Name: {entry.poolName}</div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ color: '#888', fontStyle: 'italic', textAlign: 'center' }}>
                        No snipping history yet...
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* JSTON History Section */}
              {showJston && (
                <div style={{ 
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center'
                  }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', color: '#ffc107' }}>
                      🎯 JSTON History
                    </h3>
                    <button 
                      onClick={clearHistory}
                      style={{ 
                        padding: '3px 8px',
                        fontSize: '10px',
                        backgroundColor: 'rgba(255, 0, 0, 0.1)',
                        color: '#ff0000',
                        border: '1px solid #ff0000',
                        borderRadius: '3px',
                        cursor: 'pointer'
                      }}
                    >
                      Clear
                    </button>
                  </div>
                  
                  <div style={{ 
                    flex: 1,
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '6px',
                    padding: '10px',
                    overflowY: 'auto',
                    fontSize: '11px'
                  }}>
                    {jstonHistory.length > 0 ? (
                      jstonHistory.map((entry) => (
                        <div key={entry.id} style={{ 
                          marginBottom: '8px',
                          padding: '8px',
                          backgroundColor: 'rgba(255, 193, 7, 0.1)',
                          borderRadius: '4px',
                          borderLeft: `3px solid #ffc107`
                        }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            marginBottom: '4px'
                          }}>
                            <span style={{ 
                              color: '#ffc107', 
                              fontWeight: 'bold',
                              fontSize: '12px'
                            }}>
                              JSTON Pool
                            </span>
                            <span style={{ color: '#888', fontSize: '10px' }}>
                              {formatTimestamp(entry.timestamp)}
                            </span>
                          </div>
                          <div style={{ color: '#ffffff', fontSize: '11px' }}>
                            <div>Platform: {entry.platform.toUpperCase()}</div>
                            <div>Pool: {formatAddress(entry.poolAddress)}</div>
                            <div>Price: ${entry.price.toFixed(4)}</div>
                            <div>Volume: {entry.volume.toFixed(2)}</div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ color: '#888', fontStyle: 'italic', textAlign: 'center' }}>
                        No JSTON history yet...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
