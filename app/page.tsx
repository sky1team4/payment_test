'use client';

import { useState } from 'react';

interface ApiResponse {
  success: boolean;
  url?: string;
  orderRefNum?: string;
  error?: string;
  easyPayResponse?: Record<string, unknown>;
}

interface ApiLog {
  timestamp: string;
  type: 'request' | 'response' | 'error';
  data: Record<string, unknown>;
}

export default function Home() {
  const [phone, setPhone] = useState('03001234567');
  const [amount, setAmount] = useState('10.00');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [logs, setLogs] = useState<ApiLog[]>([]);
  const [backendUrl, setBackendUrl] = useState('http://localhost:3000');

  const addLog = (type: 'request' | 'response' | 'error', data: Record<string, unknown>) => {
    const log: ApiLog = {
      timestamp: new Date().toLocaleTimeString(),
      type,
      data,
    };
    setLogs((prev) => [log, ...prev].slice(0, 50)); // Keep last 50 logs
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResponse(null);
    
    const requestData = {
      phone: phone.trim(),
      amount: amount.trim(),
    };

    // Ensure backend URL doesn't have trailing slash or endpoint path
    const baseUrl = backendUrl.replace(/\/$/, '').replace(/\/api\/payments\/initiate.*$/, '');
    const apiUrl = `${baseUrl}/api/payments/initiate`;

    addLog('request', {
      url: apiUrl,
      method: 'POST',
      body: requestData,
    });

    try {
      const startTime = Date.now();
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      let data;
      const contentType = res.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      } else {
        // If response is not JSON (e.g., HTML error page), get text
        const text = await res.text();
        addLog('error', {
          message: 'Server returned non-JSON response',
          status: res.status,
          contentType,
          body: text.substring(0, 500), // First 500 chars
        });
        data = {
          success: false,
          error: `Server returned ${contentType || 'non-JSON'} response. Status: ${res.status}. Check server logs.`,
        };
      }

      addLog('response', {
        status: res.status,
        statusText: res.statusText,
        responseTime: `${responseTime}ms`,
        data,
      });

      setResponse(data);
    } catch (error: unknown) {
      const errorObj = error instanceof Error ? error : new Error(String(error));
      addLog('error', {
        message: errorObj.message,
        stack: errorObj.stack,
        name: errorObj.name,
      });

      setResponse({
        success: false,
        error: error.message || 'Network error: Failed to connect to server',
      });
    } finally {
      setLoading(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const getLogColor = (type: string) => {
    switch (type) {
      case 'request':
        return 'text-blue-600 dark:text-blue-400';
      case 'response':
        return 'text-green-600 dark:text-green-400';
      case 'error':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            EasyPay API Tester
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Test and configure EasyPay payment API integration
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Form and Response */}
          <div className="space-y-6">
            {/* Configuration */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Configuration
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Backend URL
                  </label>
                  <input
                    type="text"
                    value={backendUrl}
                    onChange={(e) => setBackendUrl(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="http://localhost:3000"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Base URL only (e.g., http://localhost:3000 or http://192.168.100.156:3000)
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Form */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Payment Request
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="03001234567"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Amount
                  </label>
                  <input
                    type="text"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="10.00"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Initiate Payment'}
                </button>
              </form>
            </div>

            {/* API Response */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                API Response
              </h2>
              {response ? (
                <div className="space-y-4">
                  <div
                    className={`p-4 rounded-lg ${
                      response.success
                        ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                        : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`text-sm font-semibold ${
                          response.success
                            ? 'text-green-800 dark:text-green-300'
                            : 'text-red-800 dark:text-red-300'
                        }`}
                      >
                        {response.success ? '✓ Success' : '✗ Error'}
                      </span>
                    </div>
                    {response.success && response.url && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Payment URL:
                        </p>
                        <a
                          href={response.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 dark:text-blue-400 hover:underline break-all"
                        >
                          {response.url}
                        </a>
                      </div>
                    )}
                    {response.success && response.orderRefNum && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Order Reference:
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                          {response.orderRefNum}
                        </p>
                      </div>
                    )}
                    {response.error && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Error:
                        </p>
                        <p className="text-sm text-red-600 dark:text-red-400 mb-2">
                          {response.error}
                        </p>
                        {response.easyPayResponse && (
                          <div className="mt-2 bg-gray-100 dark:bg-gray-800 rounded p-2">
                            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                              Full EasyPay Response:
                            </p>
                            <pre className="text-xs text-gray-700 dark:text-gray-300 font-mono whitespace-pre-wrap">
                              {JSON.stringify(response.easyPayResponse, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-xs text-gray-700 dark:text-gray-300 font-mono whitespace-pre-wrap">
                      {JSON.stringify(response, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No response yet. Submit a payment request to see the response.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Logs */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  API Logs
                </h2>
                <button
                  onClick={clearLogs}
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  Clear
                </button>
              </div>
              <div className="space-y-2 max-h-[800px] overflow-y-auto">
                {logs.length > 0 ? (
                  logs.map((log, index) => (
                    <div
                      key={index}
                      className="border-l-4 border-gray-200 dark:border-gray-700 pl-4 py-2 bg-gray-50 dark:bg-gray-900/50 rounded-r"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-semibold ${getLogColor(log.type)}`}>
                          {log.type.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {log.timestamp}
                        </span>
                      </div>
                      <div className="bg-gray-100 dark:bg-gray-800 rounded p-2 mt-2 overflow-x-auto">
                        <pre className="text-xs text-gray-700 dark:text-gray-300 font-mono whitespace-pre-wrap">
                          {JSON.stringify(log.data, null, 2)}
                        </pre>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No logs yet. API requests will appear here.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
