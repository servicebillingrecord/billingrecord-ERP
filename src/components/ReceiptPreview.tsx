import React from "react";
import { CompanySettings, Receipt } from "../data";

interface ReceiptPreviewProps {
  settings: CompanySettings;
  receipt: Receipt;
  pageSize: "A5" | "80mm" | "A4";
}

export const ReceiptPreview = React.forwardRef<HTMLDivElement, ReceiptPreviewProps>(
  ({ settings, receipt, pageSize }, ref) => {
    const paperRef = React.useRef<HTMLDivElement | null>(null);
    const containerRef = React.useRef<HTMLDivElement | null>(null);

    const pagePixelWidth = pageSize === "A4" ? 794 : pageSize === "A5" ? 560 : 302;
    const fallbackHeight = pageSize === "A4" ? 1122 : pageSize === "A5" ? 794 : 450;

    const [containerWidth, setContainerWidth] = React.useState<number>(pagePixelWidth);
    const [paperHeight, setPaperHeight] = React.useState<number>(fallbackHeight);

    // Combine forwarded ref and local ref
    const setRef = React.useCallback((node: HTMLDivElement | null) => {
      paperRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        (ref as any).current = node;
      }
    }, [ref]);

    // Current date and time formatting (safely parse to prevent Invalid Date bugs)
    let formattedDate = receipt.date;
    try {
      if (receipt.date) {
        const d = new Date(receipt.date);
        if (!isNaN(d.getTime())) {
          formattedDate = d.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "2-digit"
          });
        }
      }
    } catch (e) {
      // Keep raw string as fallback
    }

    // Subtotal, tax amount, overall discount amount and final balance checks
    const taxValue = receipt.subtotal * (receipt.taxPercent / 100);
    const overallDiscountValue = receipt.overallDiscountType === 'flat' ? receipt.overallDiscountPercent : receipt.subtotal * (receipt.overallDiscountPercent / 100);
    
    // Auto-calculate Return/Due amounts
    const dueOrReturnDiff = receipt.amountPaid - receipt.grandTotal;
    const isOverpaid = dueOrReturnDiff > 0;
    const isUnderpaid = dueOrReturnDiff < 0;
    const absoluteDiff = Math.abs(dueOrReturnDiff);

    // Monitor resize to apply dynamic scaling factor
    React.useEffect(() => {
      const containerNode = containerRef.current;
      const paperNode = paperRef.current;

      const handleResize = () => {
        if (containerNode) {
          const rect = containerNode.getBoundingClientRect();
          setContainerWidth(rect.width);
        }
        if (paperNode) {
          setPaperHeight(paperNode.offsetHeight || fallbackHeight);
        }
      };

      handleResize();

      const observer = new ResizeObserver(() => {
        handleResize();
      });

      if (containerNode) {
        observer.observe(containerNode);
      }
      if (paperNode) {
        observer.observe(paperNode);
      }

      // Add simple timeout task as a secondary safety check once layout calculates
      const timeoutId = setTimeout(handleResize, 150);

      return () => {
        observer.disconnect();
        clearTimeout(timeoutId);
      };
    }, [pageSize, receipt]);

    // Calculate scaling percent
    // Subtract some safety horizontal padding so it doesn't touch the borders
    const horizontalPadding = 24;
    const scale = containerWidth && containerWidth < (pagePixelWidth + horizontalPadding)
      ? (containerWidth - horizontalPadding) / pagePixelWidth
      : 1;
    const finalScale = Math.min(1, Math.max(0.25, scale));

    // Dynamic width class based on pageSize selection
    const containerWidthClass = pageSize === "80mm" 
      ? "w-[80mm] text-[11px] p-3 leading-tight" 
      : pageSize === "A4"
      ? "w-[210mm] text-sm p-8"
      : "w-[148mm] text-xs p-6";

    return (
      <div 
        ref={containerRef}
        id="receipt-preview-capture-wrapper" 
        className="w-full flex justify-center bg-gray-100 p-2 md:p-4 overflow-hidden print:p-0 print:bg-white print:overflow-visible"
        style={{ height: finalScale < 1 ? `${(paperHeight * finalScale) + 16}px` : "auto" }}
      >
        <div 
          className="relative flex justify-center transition-all origin-top-left print:!w-full print:!h-auto print:!relative"
          style={{
            width: finalScale < 1 ? `${pagePixelWidth * finalScale}px` : "100%",
            height: finalScale < 1 ? `${paperHeight * finalScale}px` : "auto"
          }}
        >
          <div
            ref={setRef}
            className={`${containerWidthClass} bg-white shadow-md border border-gray-200 print:shadow-none print:border-none mx-auto text-gray-900 transition-all font-sans relative flex flex-col justify-between print:transform-none print:!w-full print:!p-5 print:!static`}
            style={{ 
              minHeight: pageSize === "80mm" ? "120mm" : pageSize === "A4" ? "297mm" : "210mm",
              transform: finalScale < 1 ? `scale(${finalScale})` : "none",
              transformOrigin: "top left",
              width: `${pagePixelWidth}px`,
              position: finalScale < 1 ? "absolute" : "relative",
              left: 0,
              top: 0
            }}
          >
            {/* Main content wrapper */}
            <div>
              {/* Header / Company Branding */}
              <div className="text-center mb-4 pb-3 border-b border-gray-200">
                {settings.logoBase64 ? (
                  <div className="flex justify-center mb-2">
                    <img
                      src={settings.logoBase64}
                      alt={settings.companyName}
                      className="max-h-14 object-contain max-w-[180px]"
                    />
                  </div>
                ) : (
                  <h1 className="text-2xl font-black tracking-wider text-gray-950 font-mono">
                    {settings.companyName.toUpperCase()}
                  </h1>
                )}
                {settings.tagline && (
                  <p className="text-[10px] text-gray-500 font-medium tracking-wide uppercase mt-0.5">
                    {settings.tagline}
                  </p>
                )}
                
                <div className="text-[9px] text-gray-500 mt-1.5 space-y-0.5 max-w-[90%] mx-auto leading-relaxed">
                  <p className="font-medium text-gray-700">{settings.address}</p>
                  <p>
                    <span className="font-bold text-gray-600">Sales:</span> {settings.phoneSales} | <span className="font-bold text-gray-600">Service:</span> {settings.phoneService}
                  </p>
                  <div className="flex justify-center items-center flex-wrap gap-x-2">
                    <span><span className="font-bold text-gray-600">WhatsApp:</span> {settings.whatsapp}</span>
                    <span>•</span>
                    <span>{settings.email}</span>
                    <span>•</span>
                    <span className="font-mono">{settings.web}</span>
                  </div>
                </div>
              </div>

              {/* Receipt Meta & Customer Block */}
              <div className="grid grid-cols-2 gap-2 mb-4 text-[10px] border-b border-gray-100 pb-3">
                <div>
                  <h3 className="font-bold text-gray-400 uppercase tracking-wider text-[8px] mb-1">
                    Bill To
                  </h3>
                  <div className="space-y-0.5 text-gray-800">
                    <p className="font-bold text-gray-950 text-xs">
                      {receipt.customerName || "Walk-in Customer"}
                    </p>
                    {receipt.phone && (
                      <p className="font-mono">
                        <span className="text-gray-400 font-sans font-normal text-[9px]">Ph:</span> {receipt.phone}
                      </p>
                    )}
                    {receipt.address && (
                      <p className="text-gray-600 truncate-2-lines italic">
                        {receipt.address}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <h3 className="font-bold text-gray-400 uppercase tracking-wider text-[8px] mb-1">
                    Invoice Meta
                  </h3>
                  <div className="space-y-0.5 text-gray-800 font-mono">
                    <p>
                      <span className="font-sans text-gray-400 text-[9px] font-normal uppercase">Receipt No:</span>{" "}
                      <span className="font-bold text-gray-950">{receipt.receiptNo || "POS-001"}</span>
                    </p>
                    <p>
                      <span className="font-sans text-gray-400 text-[9px] font-normal uppercase">Date:</span> {formattedDate}
                    </p>
                    {receipt.time && (
                      <p>
                        <span className="font-sans text-gray-400 text-[9px] font-normal uppercase">Time:</span> {receipt.time}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="mb-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-900 text-gray-500 text-[9px] font-bold uppercase tracking-wider">
                      <th className="py-1 pb-1.5 font-semibold text-gray-600">Item</th>
                      <th className="py-1 pb-1.5 text-right font-mono font-semibold text-gray-600">MRP</th>
                      <th className="py-1 pb-1.5 text-right font-mono font-semibold text-gray-600">Disc</th>
                      <th className="py-1 pb-1.5 text-right font-mono font-semibold text-gray-600">Price</th>
                      <th className="py-1 pb-1.5 text-center font-semibold text-gray-600">Qty</th>
                      <th className="py-1 pb-1.5 text-right font-mono font-semibold text-gray-950">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {receipt.items.length > 0 ? (
                      receipt.items.map((item, index) => (
                        <tr key={item.id || index} className="text-gray-800">
                          <td className="py-1.5 align-top h-auto">
                            <p className="font-semibold text-gray-950 leading-snug">
                              {item.itemName || "Unnamed Item"}
                            </p>
                            {item.category && item.category !== "Custom" && (
                              <span className="text-[8px] text-[#FF6B00] border border-[#FF6B00]/20 bg-[#FF6B00]/5 px-1 py-0.2 rounded font-sans inline-block mt-0.5 uppercase tracking-wide">
                                {item.category}
                              </span>
                            )}
                          </td>
                          <td className="py-1.5 text-right font-mono text-gray-500 align-top">
                            ৳{item.mrp.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-1.5 text-right font-mono text-gray-500 align-top">
                            {item.discountPercent > 0 ? (item.discountType === 'flat' ? `৳${item.discountPercent.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}` : `${item.discountPercent}%`) : "-"}
                          </td>
                          <td className="py-1.5 text-right font-mono text-gray-700 align-top">
                            ৳{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-1.5 text-center font-medium align-top">
                            {item.qty}
                          </td>
                          <td className="py-1.5 text-right font-mono font-bold text-gray-950 align-top">
                            ৳{item.total.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-gray-400 italic font-sans">
                          No product items entered. Please add at least one row in the form.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Totals & Calculations Block */}
              <div className="flex justify-end mb-4 pt-1.5 border-t border-gray-200">
                <div className="w-56 space-y-1 text-xs text-gray-700 font-sans">
                  <div className="flex justify-between items-center text-[10px]">
                    <span>Subtotal:</span>
                    <span className="font-mono text-gray-900 font-medium">
                      ৳{receipt.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  
                  {receipt.taxPercent > 0 && (
                    <div className="flex justify-between items-center text-[10px]">
                      <span>Tax ({receipt.taxPercent}%):</span>
                      <span className="font-mono text-gray-950">
                        ৳{taxValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  
                  {receipt.overallDiscountPercent > 0 && (
                    <div className="flex justify-between items-center text-[10px] text-emerald-700">
                      <span>Overall Discount ({receipt.overallDiscountType === 'flat' ? `৳${receipt.overallDiscountPercent}` : `${receipt.overallDiscountPercent}%`}):</span>
                      <span className="font-mono">
                        -৳{overallDiscountValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center py-1 border-t border-b border-gray-900 font-bold text-gray-950">
                    <span>Grand Total:</span>
                    <span className="font-mono text-sm">
                      ৳{receipt.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] pt-1">
                    <span>Paid ({receipt.paymentMethod}):</span>
                    <span className="font-mono font-semibold text-gray-900">
                      ৳{(receipt.amountPaid || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  {dueOrReturnDiff !== 0 && (
                    <div className="flex justify-between items-center text-[10px] pt-0.5 font-bold">
                      <span>{isOverpaid ? "Change Return:" : "Due Balance:"}</span>
                      <span className={`font-mono text-xs ${isOverpaid ? "text-emerald-700 font-bold" : "text-rose-700 font-bold"}`}>
                        ৳{absoluteDiff.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Note / Terms & Conditions */}
              {receipt.note && (
                <div className="mb-8 p-2 border border-gray-100 bg-gray-50/50 rounded text-[9px] text-gray-600 leading-normal font-sans italic">
                  <span className="font-bold text-gray-700 font-sans not-italic block mb-0.5">Notes / Terms:</span>
                  {receipt.note}
                </div>
              )}
            </div>

            {/* Sizable Footer — Signature Lines */}
            <div className="mt-auto pt-10">
              <div className="grid grid-cols-4 gap-2 text-center text-[8px] text-gray-800 font-sans pt-3">
                <div className="border-t border-dashed border-gray-300 pt-1 pointer-events-none">
                  <p className="font-semibold text-gray-950">Received by</p>
                  <p className="text-[7px] text-gray-400 italic">Signature / Date</p>
                </div>
                <div className="border-t border-dashed border-gray-300 pt-1 pointer-events-none">
                  <p className="font-semibold text-gray-950">Prepared by</p>
                  <p className="text-[7px] text-gray-400 italic">Billing Officer</p>
                </div>
                <div className="border-t border-dashed border-gray-300 pt-1 pointer-events-none">
                  <p className="font-semibold text-gray-950">Checked by</p>
                  <p className="text-[7px] text-gray-400 italic">Inventory Control</p>
                </div>
                <div className="border-t border-dashed border-gray-300 pt-1 pointer-events-none">
                  <p className="font-semibold text-gray-950">Authorized by</p>
                  <p className="text-[7px] text-gray-400 italic">Manager Official</p>
                </div>
              </div>
              
              {/* System Print timestamp */}
              <div className="text-center mt-4 text-[7px] text-gray-400 font-mono select-none">
                Billingrecord POS Ecosystem • Printed on {new Date().toLocaleString()} (Local App State)
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

ReceiptPreview.displayName = "ReceiptPreview";
