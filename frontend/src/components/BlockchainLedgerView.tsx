import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ExternalLink, 
  Boxes, 
  Copy, 
  Check, 
  Database, 
  Cpu, 
  Layers,
  ArrowRight,
  Info
} from 'lucide-react';
import { api } from '../services/api';
import { HoneyBatch } from '../types';

interface BlockchainLedgerViewProps {
  initialBatchId?: string;
  batches: HoneyBatch[];
  onBackToBatches: () => void;
}

export const BlockchainLedgerView: React.FC<BlockchainLedgerViewProps> = ({
  initialBatchId = 'HC-2026-0001',
  batches,
  onBackToBatches
}) => {
  const [selectedBatchId, setSelectedBatchId] = useState<string>(initialBatchId);
  const [blockchainRecord, setBlockchainRecord] = useState<any | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    async function loadRecord() {
      try {
        const res = await api.getBlockchainRecord(selectedBatchId);
        if (res?.record) {
          setBlockchainRecord(res.record);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadRecord();
  }, [selectedBatchId]);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const selectedBatch = batches.find(b => b.batch_id === selectedBatchId) || batches[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Decentralized Blockchain Ledger Inspector
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                On-chain batch registrations, cryptographic hashes, and block confirmations
              </p>
            </div>
          </div>
        </div>

        {/* Batch Selector Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Inspect Batch:</span>
          <select
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
            className="text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {batches.map(b => (
              <option key={b.batch_id} value={b.batch_id}>
                {b.batch_id} - {b.honey_type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Demo Blockchain Environment Banner (Section 14) */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold">Demo Blockchain Environment Notice:</strong> This node interacts with an EVM testnet simulation engine with canonical SHA-256 data hashing matching our Solidity smart contract <code>HoneyBatchRegistry.sol</code>. Real transaction hashes and block confirmations are anchored to the test environment.
        </div>
      </div>

      {/* BLOCKCHAIN DETAILS CARD (Section 14) */}
      {blockchainRecord && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block">
                Immutable Ledger Anchor
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                Batch {blockchainRecord.batch_id} Block Record
              </h2>
            </div>
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Blockchain Status: {blockchainRecord.verification_status}
            </div>
          </div>

          {/* Key-Value Block Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            
            {/* Batch ID */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-slate-400 font-sans block text-[11px]">Batch Identifier</span>
              <strong className="text-slate-900 font-bold text-sm">{blockchainRecord.batch_id}</strong>
            </div>

            {/* Network */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-slate-400 font-sans block text-[11px]">Blockchain Network</span>
              <strong className="text-slate-900 font-bold text-sm">{blockchainRecord.network}</strong>
            </div>

            {/* Smart Contract Address */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-sans text-[11px]">Contract Address (HoneyBatchRegistry.sol)</span>
                <button
                  onClick={() => copyToClipboard(blockchainRecord.contract_address, 'contract')}
                  className="text-slate-500 hover:text-slate-800 flex items-center gap-1 font-sans text-[10px]"
                >
                  {copiedKey === 'contract' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  Copy
                </button>
              </div>
              <div className="text-slate-800 font-bold break-all">{blockchainRecord.contract_address}</div>
            </div>

            {/* Transaction Hash */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-sans text-[11px]">Transaction Hash (TxID)</span>
                <button
                  onClick={() => copyToClipboard(blockchainRecord.tx_hash, 'tx')}
                  className="text-slate-500 hover:text-slate-800 flex items-center gap-1 font-sans text-[10px]"
                >
                  {copiedKey === 'tx' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  Copy
                </button>
              </div>
              <div className="text-slate-800 font-bold break-all">{blockchainRecord.tx_hash}</div>
            </div>

            {/* Block Number */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-slate-400 font-sans block text-[11px]">Block Number</span>
              <strong className="text-slate-900 font-bold text-sm">#{blockchainRecord.block_number}</strong>
            </div>

            {/* Timestamp */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-slate-400 font-sans block text-[11px]">Block Registration Timestamp</span>
              <strong className="text-slate-900 font-bold text-sm">{blockchainRecord.timestamp}</strong>
            </div>

            {/* Data Hash */}
            <div className="p-4 bg-amber-50/50 rounded-2xl border border-honey-200 space-y-1 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-honey-900 font-sans font-bold text-[11px]">
                  Canonical SHA-256 Batch Metadata Hash
                </span>
                <button
                  onClick={() => copyToClipboard(blockchainRecord.data_hash, 'hash')}
                  className="text-honey-800 hover:text-honey-950 flex items-center gap-1 font-sans text-[10px]"
                >
                  {copiedKey === 'hash' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  Copy
                </button>
              </div>
              <div className="text-honey-900 font-bold break-all">{blockchainRecord.data_hash}</div>
            </div>

          </div>

          {/* Action Link: View on Explorer */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <a
              href={blockchainRecord.explorer_url}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center gap-2 transition-all shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
              View on Blockchain Explorer (Polygonscan)
            </a>

            <button
              onClick={onBackToBatches}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1"
            >
              Back to Batches List <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
