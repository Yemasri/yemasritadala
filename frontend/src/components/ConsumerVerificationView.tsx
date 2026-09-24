import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  QrCode, 
  Search, 
  ExternalLink, 
  Droplets, 
  MapPin, 
  Calendar, 
  Scale, 
  Building2, 
  Cpu, 
  Award, 
  FileCheck,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  Home,
  Printer
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { api, getPhoneScannableVerifyUrl } from '../services/api';
import { HoneyBatch } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

interface ConsumerVerificationViewProps {
  initialBatchId?: string;
  batches: HoneyBatch[];
  onViewBlockchainDetails: (batchId: string) => void;
}

export const ConsumerVerificationView: React.FC<ConsumerVerificationViewProps> = ({
  initialBatchId = 'HC-2026-0001',
  batches,
  onViewBlockchainDetails
}) => {
  const { t } = useLanguage();
  const [batchIdInput, setBatchIdInput] = useState(initialBatchId);
  const [verificationData, setVerificationData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showFullTimeline, setShowFullTimeline] = useState(true);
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

  const fetchVerification = async (targetId: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.verifyBatch(targetId);
      if (res.success) {
        setVerificationData(res);
      } else {
        setErrorMsg(res.message || 'Batch could not be verified.');
        setVerificationData(null);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Blockchain verification is temporarily unavailable. Please try again.');
      setVerificationData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialBatchId) {
      setBatchIdInput(initialBatchId);
      fetchVerification(initialBatchId);
    }
  }, [initialBatchId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (batchIdInput.trim()) {
      fetchVerification(batchIdInput.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/50 via-white to-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Multilingual Switcher Header for Consumers */}
        <div className="bg-white/80 backdrop-blur-sm p-3 rounded-2xl border border-slate-200 shadow-2xs flex justify-center">
          <LanguageSelector variant="pills" />
        </div>

        {/* Zero-Login Public Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-honey-100 text-honey-950 text-sm font-bold border border-honey-300">
            <ShieldCheck className="w-4 h-4 text-honey-700" />
            {t('verify.portal_badge', 'Public Honey Traceability Portal')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {t('verify.header_title', 'HONEY CHAIN')}
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {t('verify.header_subtitle', 'Zero-login decentralized verification. Scan product QR code or enter Batch ID to audit authenticity.')}
          </p>
        </div>

        {/* Search / Scan Bar */}
        <form onSubmit={handleSearchSubmit} className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t('verify.search_placeholder', 'Enter Batch ID (e.g. HC-2026-0001)')}
              value={batchIdInput}
              onChange={(e) => setBatchIdInput(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-honey-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-honey-600 hover:bg-honey-700 text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all"
          >
            <QrCode className="w-4 h-4" />
            {t('verify.btn_verify', 'Verify')}
          </button>
        </form>

        {/* Quick Demo Batch Selector Pills */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-semibold text-xs">{t('verify.demo_batches', 'Demo Batches:')}</span>
          {batches.map(b => (
            <button
              key={b.batch_id}
              onClick={() => {
                setBatchIdInput(b.batch_id);
                fetchVerification(b.batch_id);
              }}
              className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold border transition-all ${
                b.batch_id === batchIdInput
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {b.batch_id}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-full border-4 border-honey-200 border-t-honey-600 animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-700">Recalculating SHA-256 Canonical Hash...</p>
            <p className="text-xs text-slate-400">Verifying tamper-proof state on EVM ledger</p>
          </div>
        )}

        {/* Error State */}
        {errorMsg && !loading && (
          <div className="p-8 text-center bg-rose-50 border border-rose-200 rounded-3xl space-y-3">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-rose-900">Verification Failed</h3>
            <p className="text-xs text-rose-700 font-medium max-w-sm mx-auto">{errorMsg}</p>
          </div>
        )}

        {/* VERIFIED BATCH CARD (Section 13) */}
        {verificationData && !loading && (
          <div className="space-y-6">
            
            {/* Primary Authenticity Banner */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 sm:p-8 rounded-3xl shadow-xl space-y-3 relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-36 h-36 bg-white/10 rounded-full blur-xl pointer-events-none" />
              
              <div className="flex items-center justify-between">
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                  HONEY CHAIN VERIFIED
                </span>
                <span className="text-emerald-200 font-mono text-xs">
                  {verificationData.blockchain.network}
                </span>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <div className="w-12 h-12 rounded-full bg-white text-emerald-700 flex items-center justify-center shadow-lg shrink-0">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                    {t('verify.verified_banner', '✓ VERIFIED BATCH')}
                  </h2>
                  <p className="text-sm text-emerald-100 font-medium">
                    {t('verify.verified_sub', 'Blockchain record successfully verified. 100% genuine raw honey.')}
                  </p>
                </div>
              </div>

              {/* Cryptographic Comparison Subcard (Section 24) */}
              <div className="bg-black/20 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2 mt-4 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-200">{t('verify.crypto_proof', 'Cryptographic Proof:')}</span>
                  <span className="font-extrabold text-white bg-emerald-500/30 px-2.5 py-0.5 rounded-full border border-emerald-400/40">
                    {t('verify.status_match', 'MATCH ✓')}
                  </span>
                </div>
                <div className="text-[11px] text-emerald-100 truncate">
                  <strong>{t('verify.on_chain_hash', 'On-Chain Hash:')}</strong> {verificationData.hash_comparison.blockchain_recorded_hash}
                </div>
              </div>
            </div>

            {/* OFFICIAL SCANNABLE BOTTLE QR CODE CARD */}
            <div className="bg-gradient-to-br from-amber-50/90 via-white to-amber-50/60 p-6 sm:p-7 rounded-3xl border-2 border-amber-200 shadow-md flex flex-col sm:flex-row items-center gap-7">
              <div className="p-4 bg-white rounded-2xl shadow-sm border border-amber-200/90 shrink-0 text-center">
                <QRCodeSVG
                  value={getPhoneScannableVerifyUrl(verificationData.batch_id, lanIp)}
                  size={175}
                  level="H"
                  includeMargin={true}
                />
                <span className="text-xs font-mono font-black text-slate-900 block mt-2">
                  {verificationData.batch_id}
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 block mt-1">
                  📶 Wi-Fi Scan Ready
                </span>
              </div>
              <div className="space-y-2.5 text-center sm:text-left flex-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-honey-800 uppercase tracking-wide bg-amber-100/90 px-3 py-1 rounded-full border border-amber-300">
                  <QrCode className="w-4 h-4 text-honey-700" />
                  {t('verify.qr_badge', 'Official Consumer Bottle QR Tag')}
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {t('verify.qr_title', 'Scan to Verify with Any Smartphone')}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  {t('verify.qr_desc', 'This cryptographic QR code is printed on every physical jar of this batch. Point your phone camera directly at the screen to instantly load this verification report on your phone!')}
                </p>
                <div className="p-2.5 bg-amber-100/50 rounded-xl border border-amber-200/70 text-xs text-amber-950 font-medium">
                  📱 <strong>Mobile Wi-Fi Link:</strong> <code>{getPhoneScannableVerifyUrl(verificationData.batch_id, lanIp)}</code>
                </div>
                <div className="pt-2 flex flex-wrap gap-3 justify-center sm:justify-start">
                  <a
                    href={`/verify/${verificationData.batch_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-honey-600 hover:bg-honey-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {t('verify.btn_direct_url', 'Open Direct URL')}
                  </a>
                  <button
                    onClick={() => window.print()}
                    className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm border border-slate-200 flex items-center gap-2 shadow-2xs transition-all"
                  >
                    <Printer className="w-4 h-4 text-slate-500" />
                    {t('verify.btn_print', 'Print Bottle Label')}
                  </button>
                </div>
              </div>
            </div>

            {/* PRODUCT METADATA CARD (Section 13) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t('verify.product_desc', 'Product Description')}
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 mt-0.5">
                    {verificationData.details.honey_type}
                  </h3>
                </div>
                <div className="font-mono text-sm font-extrabold bg-honey-50 text-honey-900 px-3 py-1.5 rounded-xl border border-honey-200 self-start sm:self-auto">
                  {verificationData.batch_id}
                </div>
              </div>

              {/* Grid of Key Info */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                
                <div className="p-3.5 bg-slate-50 rounded-2xl">
                  <span className="text-slate-400 block font-medium">
                    {t('verify.certified_producer', 'Certified Producer')}
                  </span>
                  <strong className="text-slate-900 font-bold text-sm block mt-0.5">
                    {verificationData.details.producer_name}
                  </strong>
                  <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">
                    KVIC Registered
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl">
                  <span className="text-slate-400 block font-medium">
                    {t('verify.harvest_origin', 'Harvest Origin')}
                  </span>
                  <strong className="text-slate-900 font-bold text-sm block mt-0.5 truncate">
                    {verificationData.details.origin}
                  </strong>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Hive {verificationData.details.hive_code}
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl">
                  <span className="text-slate-400 block font-medium">
                    {t('verify.harvest_date', 'Harvest Date')}
                  </span>
                  <strong className="text-slate-900 font-bold text-sm block mt-0.5">
                    {verificationData.details.harvest_date}
                  </strong>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Cold Extraction
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl">
                  <span className="text-slate-400 block font-medium">
                    {t('verify.batch_qty', 'Batch Quantity')}
                  </span>
                  <strong className="text-slate-900 font-bold text-sm block mt-0.5">
                    {verificationData.details.quantity_kg} kg
                  </strong>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Single Apiary Yield
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl">
                  <span className="text-slate-400 block font-medium">
                    {t('verify.blockchain_status', 'Blockchain Status')}
                  </span>
                  <strong className="text-emerald-600 font-bold text-sm block mt-0.5">
                    VERIFIED ✓
                  </strong>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Immutable Block
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl">
                  <span className="text-slate-400 block font-medium">
                    {t('verify.qr_status', 'QR Status')}
                  </span>
                  <strong className="text-emerald-600 font-bold text-sm block mt-0.5">
                    VALID ✓
                  </strong>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Authentic Seal
                  </span>
                </div>

              </div>

              {/* Lab Quality Analysis Card */}
              <div className="bg-amber-50/60 rounded-2xl p-4 border border-honey-200/80 space-y-2.5">
                <div className="flex items-center gap-2 font-extrabold text-sm text-amber-950">
                  <Award className="w-4 h-4 text-honey-600" />
                  {t('verify.lab_title', 'KVIC Laboratory Quality Analysis')}
                </div>
                <div className="grid grid-cols-3 gap-3 text-center text-xs">
                  <div className="bg-white p-3 rounded-xl border border-honey-100 shadow-2xs">
                    <span className="text-xs text-slate-400 font-medium block">{t('verify.moisture', 'Moisture')}</span>
                    <strong className="text-slate-900 font-extrabold text-base">{verificationData.details.lab_analysis.moisture_pct}%</strong>
                    <span className="text-[10px] text-emerald-600 block font-semibold">Standard &lt; 20%</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-honey-100 shadow-2xs">
                    <span className="text-xs text-slate-400 font-medium block">{t('verify.hmf', 'HMF Content')}</span>
                    <strong className="text-slate-900 font-extrabold text-base">{verificationData.details.lab_analysis.hmf_content}</strong>
                    <span className="text-[10px] text-emerald-600 block font-semibold">Fresh &lt; 40 mg</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-honey-100 shadow-2xs">
                    <span className="text-xs text-slate-400 font-medium block">{t('verify.purity', 'Purity Score')}</span>
                    <strong className="text-slate-900 font-extrabold text-base">{verificationData.details.lab_analysis.purity_score}%</strong>
                    <span className="text-[10px] text-emerald-600 block font-semibold">{t('verify.zero_invert', 'Zero Invert Sugar')}</span>
                  </div>
                </div>
              </div>

              {/* Action: View On-Chain Ledger */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => onViewBlockchainDetails(verificationData.batch_id)}
                  className="text-xs font-bold text-honey-700 hover:text-honey-800 flex items-center gap-1.5"
                >
                  <ExternalLink className="w-4 h-4" />
                  {t('verify.view_ledger', 'View Full Blockchain Transaction & Block Details')}
                </button>
              </div>
            </div>

            {/* TRACEABILITY TIMELINE (Section 13 & Section 15) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    Full Supply Chain Traceability Timeline
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    7-stage verifiable journey from bee farm to sealed consumer bottle
                  </p>
                </div>
                <button
                  onClick={() => setShowFullTimeline(!showFullTimeline)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  {showFullTimeline ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
              </div>

              {showFullTimeline && (
                <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-emerald-500 before:via-amber-400 before:to-emerald-600">
                  {verificationData.traceability_timeline?.map((step: any, idx: number) => (
                    <div key={idx} className="relative group">
                      
                      {/* Node Bullet Icon */}
                      <div className="absolute -left-6 sm:-left-8 top-0.5 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white border-2 border-emerald-500 text-emerald-600 flex items-center justify-center shadow-xs">
                        <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
                      </div>

                      <div className="bg-slate-50/70 rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-2 group-hover:bg-amber-50/30 transition-all">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                          <span className="text-xs font-black text-slate-900">
                            Stage {step.stage}: {step.title}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">
                            {step.date}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 font-medium">
                          <strong>Location:</strong> {step.location} • <strong>Party:</strong> {step.entity}
                        </div>

                        <p className="text-xs text-slate-500 leading-relaxed">
                          {step.description}
                        </p>

                        <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 pt-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Status: {step.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>
        )}

      </div>
    </div>
  );
};
