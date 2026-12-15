import { ExternalLink, QrCode, ScanLine, Smartphone } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatINR, useStore } from '../context/StoreContext';
import { generateQrMatrix } from '../utils/qrcode';

interface UpiQrCodeProps {
  amount: number;
  orderRef: string;
  mode?: 'scanner' | 'upi';
}

export function UpiQrCode({ amount, orderRef, mode = 'upi' }: UpiQrCodeProps) {
  const { settings } = useStore();
  const formattedAmount = amount.toFixed(2);
  const hasCustomScanner = Boolean(settings.scannerQrImage);
  const [preferDynamicQr, setPreferDynamicQr] = useState(false);

  const { upiUrl, gpayUrl, matrix } = useMemo(() => {
    const params = new URLSearchParams({
      pa: settings.upiId,
      pn: settings.upiMerchantName,
      am: formattedAmount,
      cu: 'INR',
      tn: `Infinity Eyewear ${orderRef}`,
    });
    const upi = `upi://pay?${params.toString()}`;
    const gpay = `tez://upi/pay?${params.toString()}`;
    return {
      upiUrl: upi,
      gpayUrl: gpay,
      matrix: generateQrMatrix(upi),
    };
  }, [formattedAmount, orderRef, settings.upiId, settings.upiMerchantName]);

  const moduleCount = matrix.length;
  const quietZone = 4;
  const totalSize = moduleCount + quietZone * 2;
  const showCustomImage = mode === 'scanner' && hasCustomScanner && !preferDynamicQr;

  return (
    <div className="rounded-xl border border-[#2563EB]/25 bg-[#F4F8FF] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="shrink-0 space-y-2 text-center">
          <div className="rounded-xl border border-black/10 bg-white p-3 shadow-sm">
            {showCustomImage ? (
              <img
                src={settings.scannerQrImage}
                alt={`Payment QR Scanner for ${settings.upiMerchantName}`}
                className="h-44 w-44 sm:h-48 sm:w-48 object-contain rounded-lg"
              />
            ) : (
              <svg
                viewBox={`0 0 ${totalSize} ${totalSize}`}
                className="h-44 w-44 sm:h-48 sm:w-48"
                role="img"
                aria-label={`Payment QR Scanner for ${formatINR(amount)} to ${settings.upiId}`}
              >
                <rect width={totalSize} height={totalSize} fill="#FFFFFF" />
                {matrix.map((row, rIdx) =>
                  row.map((cell, cIdx) =>
                    cell ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={cIdx + quietZone}
                        y={rIdx + quietZone}
                        width={1.03}
                        height={1.03}
                        fill="#111111"
                      />
                    ) : null
                  )
                )}
              </svg>
            )}
          </div>

          {mode === 'scanner' && hasCustomScanner && (
            <button
              type="button"
              onClick={() => setPreferDynamicQr((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              {showCustomImage ? (
                <>
                  <QrCode className="h-3 w-3" aria-hidden="true" />
                  <span>Switch to Exact-Amount QR</span>
                </>
              ) : (
                <>
                  <ScanLine className="h-3 w-3" aria-hidden="true" />
                  <span>Show Store QR Scanner</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#1D4ED8]">
              {mode === 'scanner' ? 'UPI Payment Scanner · Scan & Pay' : 'Google Pay · BHIM UPI QR'}
            </p>
            <h3 className="font-display text-lg font-bold text-[#111111] mt-0.5">
              Scan & Pay {formatINR(amount)}
            </h3>
            <p className="text-xs text-[#52525B] mt-1 leading-relaxed">
              {mode === 'scanner'
                ? 'Open Google Pay, PhonePe, Paytm, or BHIM scanner on your phone and scan the QR code to complete payment.'
                : 'Scan this live UPI QR code using Google Pay, PhonePe, or Paytm, or tap the external payment button below on mobile.'}
            </p>
          </div>

          <div className="rounded-lg border border-black/8 bg-white px-3.5 py-2.5 text-xs space-y-1 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">Merchant</span>
              <span className="font-semibold text-[#111111]">{settings.upiMerchantName}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">UPI ID</span>
              <span className="font-mono font-medium text-[#111111]">{settings.upiId}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">Order Reference</span>
              <span className="font-mono font-medium text-[#111111]">{orderRef}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
            <a
              href={gpayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors min-h-[42px]"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Open Google Pay App</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href={upiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#111111] hover:border-[#2563EB] hover:text-[#1D4ED8] transition-colors min-h-[42px]"
            >
              <span>Any UPI App Link</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
