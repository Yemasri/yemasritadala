import React, { useState, useEffect } from 'react';
import { 
  Boxes, 
  PlusCircle, 
  QrCode, 
  ShieldCheck, 
  ExternalLink, 
  Download, 
  Printer, 
  Search, 
  Filter, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  X,
  FileCheck,
  Award
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { HoneyBatch, Hive } from '../types';
import { api, getPhoneScannableVerifyUrl } from '../services/api';

interface BatchManagementProps {
  batches: HoneyBatch[];
  hives: Hive[];
  onRefreshBatches: () => void;
  onVerifyBatch: (batchId: string) => void;
  onViewBlockchain: (batchId: string) => void;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
}

export const BatchManagement: React.FC<BatchManagementProps> = ({
  batches,
  hives,
  onRefreshBatches,
  onVerifyBatch,
  onViewBlockchain,
  isCreateModalOpen,
  setIsCreateModalOpen
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQRBatch, setSelectedQRBatch] = useState<HoneyBatch | null>(null);
  const [lanIp, setLanIp] = useState('192.168.224.252');

  useEffect(() => {
    api.getNetworkInfo().then(info => {
      if (info?.public_url) {
        setLanIp(info.public_url);
      } else if (info?.local_ip) {
        setLanIp(info.local_ip);
      }
    }).catch(err => console.warn(err));
  }, []);

  // New Batch Form State
  const autoNextBatchId = `HC-2026-000${batches.length + 1}`;
  const [formData, setFormData] = useState({
    batch_id: autoNextBatchId,
    hive_id: hives[0]?.id || 'h-01',
    honey_type: 'Raw Mustard Floral Honey',
    harvest_date: new Date().toISOString().split('T')[0],
    quantity_kg: 25.0,
    harvest_location: 'Warangal, Telangana, India',
    processing_location: 'KVIC Certified Regional Processing Center, Warangal',
    packaging_date: new Date().toISOString().split('T')[0]
  });

  const [submitting, setSubmitting] = useState(false);
  const [createdSuccessBatch, setCreatedSuccessBatch] = useState<any | null>(null);

  const filteredBatches = batches.filter(b => 
    b.batch_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.honey_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.harvest_location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.beekeeper_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.createBatch(formData);
      if (res.success) {
        setCreatedSuccessBatch(res.batch);
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        onRefreshBatches();
      }
    } catch (err) {
      console.error('Batch creation error', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadQR = (batchId: string) => {
    const svgElement = document.getElementById(`qr-code-${batchId}`);
    if (!svgElement) return;
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `HoneyChain_QR_${batchId}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintLabel = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header & New Batch Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Honey Batch Registry & Traceability
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Create verified harvest batches with canonical SHA-256 hashes and tamper-evident QR codes
          </p>
        </div>

        <button
          onClick={() => {
            setCreatedSuccessBatch(null);
            setIsCreateModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-honey-600 to-amber-600 hover:from-honey-700 hover:to-amber-700 text-white font-bold text-sm shadow-md shadow-honey-500/20 flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Create Honey Batch
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by batch ID, honey type, origin..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-honey-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 self-end sm:self-auto">
          <span>Showing <strong>{filteredBatches.length}</strong> batches</span>
          <span className="text-slate-300">|</span>
          <span className="text-emerald-700 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> All Blockchain Anchored
          </span>
        </div>
      </div>

      {/* BATCHES TABLE (Section 10) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Batch ID</th>
                <th className="px-4 py-3.5">Hive & Beekeeper</th>
                <th className="px-4 py-3.5">Honey Type</th>
                <th className="px-4 py-3.5">Harvest Date</th>
                <th className="px-4 py-3.5">Quantity</th>
                <th className="px-4 py-3.5">Blockchain Status</th>
                <th className="px-4 py-3.5">QR Code</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBatches.map((batch) => (
                <tr key={batch.id} className="hover:bg-amber-50/30 transition-colors">
                  <td className="px-5 py-4 font-mono font-black text-slate-900 text-xs">
                    <span className="bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md border border-slate-200">
                      {batch.batch_id}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="font-bold text-slate-900">{batch.hive_code}</div>
                    <div className="text-[11px] text-slate-500 truncate max-w-[140px]">{batch.beekeeper_name}</div>
                  </td>

                  <td className="px-4 py-4 font-medium text-slate-800">
                    {batch.honey_type}
                  </td>

                  <td className="px-4 py-4">
                    <div className="font-semibold text-slate-700">{batch.harvest_date}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[120px]">{batch.harvest_location}</div>
                  </td>

                  <td className="px-4 py-4 font-bold text-slate-900">
                    {batch.quantity_kg} kg
                  </td>

                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      Blockchain Verified ✓
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <button
                      onClick={() => setSelectedQRBatch(batch)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:border-honey-400 bg-white hover:bg-honey-50 text-slate-700 transition-all shadow-2xs flex items-center gap-1.5 text-[11px] font-semibold"
                    >
                      <QrCode className="w-4 h-4 text-honey-600" />
                      View QR
                    </button>
                  </td>

                  <td className="px-5 py-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => onVerifyBatch(batch.batch_id)}
                      className="px-2.5 py-1 rounded-lg bg-honey-50 text-honey-800 hover:bg-honey-100 font-bold text-xs transition-colors"
                      title="Open Consumer Verification Page"
                    >
                      Verify
                    </button>

                    <button
                      onClick={() => onViewBlockchain(batch.batch_id)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors"
                      title="Inspect Blockchain Block & Hash"
                    >
                      Block Record
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE HONEY BATCH MODAL (Section 11) */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 relative my-8">
            
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            {!createdSuccessBatch ? (
              <>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-honey-100 text-honey-900 text-xs font-bold">
                    <Boxes className="w-3.5 h-3.5 text-honey-700" />
                    New Harvest Batch Registration
                  </div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    Register Honey Batch on Blockchain
                  </h2>
                  <p className="text-xs text-slate-500">
                    Generates canonical SHA-256 metadata hash, anchors onto EVM ledger, and issues unique QR verification code.
                  </p>
                </div>

                <form onSubmit={handleSubmitBatch} className="space-y-4 text-xs">
                  
                  {/* Batch ID (Auto generated) */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Batch ID (Automatically Generated)
                    </label>
                    <input
                      type="text"
                      disabled
                      value={formData.batch_id}
                      className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-mono font-black text-slate-800 text-sm cursor-not-allowed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Hive ID */}
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Source Hive ID
                      </label>
                      <select
                        value={formData.hive_id}
                        onChange={(e) => setFormData({ ...formData, hive_id: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                      >
                        {hives.map(h => (
                          <option key={h.id} value={h.id}>
                            {h.hive_code} - {h.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Honey Type */}
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Honey Floral Type
                      </label>
                      <select
                        value={formData.honey_type}
                        onChange={(e) => setFormData({ ...formData, honey_type: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                      >
                        <option value="Raw Mustard Floral Honey">Raw Mustard Floral Honey</option>
                        <option value="Wild Forest Multifloral Honey">Wild Forest Multifloral Honey</option>
                        <option value="Himalayan Acacia Nectar Honey">Himalayan Acacia Nectar Honey</option>
                        <option value="Eucalyptus Organic Honey">Eucalyptus Organic Honey</option>
                        <option value="Jamun Herbal Honey">Jamun Herbal Honey</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Harvest Date */}
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Harvest Date
                      </label>
                      <input
                        type="date"
                        value={formData.harvest_date}
                        onChange={(e) => setFormData({ ...formData, harvest_date: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                      />
                    </div>

                    {/* Quantity (kg) */}
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Harvested Quantity (kg)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="500"
                        step="0.5"
                        value={formData.quantity_kg}
                        onChange={(e) => setFormData({ ...formData, quantity_kg: parseFloat(e.target.value) })}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                      />
                    </div>
                  </div>

                  {/* Harvest Location */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Harvest Location (Apiary Coordinates / Village)
                    </label>
                    <input
                      type="text"
                      value={formData.harvest_location}
                      onChange={(e) => setFormData({ ...formData, harvest_location: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                    />
                  </div>

                  {/* Processing Location */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Processing & Packaging Unit
                    </label>
                    <input
                      type="text"
                      value={formData.processing_location}
                      onChange={(e) => setFormData({ ...formData, processing_location: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                    />
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-honey-600 to-amber-600 hover:from-honey-700 hover:to-amber-700 text-white font-extrabold text-sm shadow-lg shadow-honey-500/25 transition-all flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <>Anchoring to Blockchain...</>
                      ) : (
                        <>
                          <ShieldCheck className="w-5 h-5" />
                          Compute Canonical Hash & Register Batch
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* Success Page (Section 11: "Batch Successfully Registered") */
              <div className="text-center space-y-5 py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div>
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    Registration Confirmed
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
                    Batch Successfully Registered!
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Cryptographic hash registered on Polygon Amoy EVM testnet.
                  </p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-xs text-left space-y-2.5 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Batch ID:</span>
                    <strong className="text-slate-900 font-bold">{createdSuccessBatch.batch_id}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Blockchain Status:</span>
                    <strong className="text-emerald-600 font-bold">Verified ✓</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Block Number:</span>
                    <span className="text-slate-700">#{createdSuccessBatch.block_number}</span>
                  </div>
                  <div className="flex justify-between truncate">
                    <span className="text-slate-500">Canonical Hash:</span>
                    <span className="text-honey-700 truncate max-w-[200px]">{createdSuccessBatch.canonical_hash}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">QR Code:</span>
                    <strong className="text-emerald-600">Generated & Active</strong>
                  </div>
                </div>

                {/* QR Preview in Success Modal */}
                <div className="p-4 bg-amber-50/60 rounded-2xl border border-honey-200 flex flex-col items-center">
                  <QRCodeSVG
                    id={`qr-code-${createdSuccessBatch.batch_id}`}
                    value={getPhoneScannableVerifyUrl(createdSuccessBatch.batch_id, lanIp)}
                    size={140}
                    level="H"
                    includeMargin={true}
                  />
                  <div className="text-xs font-bold text-slate-800 mt-2">
                    HONEY CHAIN • Batch {createdSuccessBatch.batch_id}
                  </div>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 mt-1">
                    📶 Wi-Fi Phone Scan Ready
                  </span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setIsCreateModalOpen(false);
                      onVerifyBatch(createdSuccessBatch.batch_id);
                    }}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-honey-600 to-amber-600 text-white font-bold text-xs shadow-md shadow-honey-500/20"
                  >
                    Open Consumer Verification Page
                  </button>
                  <button
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* QR CODE PREVIEW & PRINT MODAL (Section 12) */}
      {selectedQRBatch && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 relative">
            
            <button
              onClick={() => setSelectedQRBatch(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <span className="text-xs font-extrabold text-honey-600 uppercase tracking-wider">
                Cryptographic Traceability Label
              </span>
              <h3 className="text-xl font-black text-slate-900">
                Batch QR Code System
              </h3>
            </div>

            {/* Printable Label Card Preview */}
            <div id="printable-honey-label" className="p-6 bg-gradient-to-b from-amber-50/50 to-white rounded-2xl border-2 border-dashed border-amber-300 text-center space-y-3 shadow-inner">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                HONEY CHAIN
              </div>
              <div className="text-[11px] font-bold text-emerald-700">
                Verified Genuine Honey
              </div>

              <div className="flex justify-center my-2 p-2 bg-white rounded-xl shadow-xs border border-slate-100 w-fit mx-auto">
                <QRCodeSVG
                  id={`qr-code-${selectedQRBatch.batch_id}`}
                  value={getPhoneScannableVerifyUrl(selectedQRBatch.batch_id, lanIp)}
                  size={180}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="font-mono font-black text-sm text-slate-900">
                Batch: {selectedQRBatch.batch_id}
              </div>
              <p className="text-[11px] text-slate-600 font-medium">
                Point any smartphone camera to verify blockchain origin, KVIC lab purity & harvest integrity.
              </p>
            </div>

            <div className="text-xs space-y-1 font-mono text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="text-emerald-800 font-bold">📶 Mobile Wi-Fi Scan URL:</div>
              <div className="text-[11px] text-slate-700 break-all font-bold">{getPhoneScannableVerifyUrl(selectedQRBatch.batch_id, lanIp)}</div>
              <div className="text-[10px] text-slate-400 pt-1"><strong>Recorded Hash:</strong> {selectedQRBatch.canonical_hash.substring(0, 24)}...</div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleDownloadQR(selectedQRBatch.batch_id)}
                className="py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download SVG
              </button>

              <button
                onClick={handlePrintLabel}
                className="py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Printer className="w-4 h-4" /> Print Label
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
