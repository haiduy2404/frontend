/**
 * Hàm dùng chung tính Cộng tiền hàng / VAT / Tổng cộng cho một phiếu nhập kho.
 * Phiếu nhập kho là chuẩn; mọi chứng từ đi kèm (phiếu chuyển tiền, ...) phải
 * gọi hàm này để số tiền luôn khớp nhau.
 *
 * Cách tính:
 * - Thành tiền từng dòng = roundMoney(số lượng × đơn giá), giống hóa đơn GTGT.
 * - Cộng tiền hàng = Σ thành tiền các dòng đã làm tròn.
 * - VAT theo từng mức (0/5/8/10%): nếu phiếu có số VAT đã lưu
 *   (receipt.vat_amount_summary.vatXamount) thì dùng số đó, ngược lại
 *   = Σ roundMoney(thành tiền dòng × X%).
 * - Tổng cộng = round(Cộng tiền hàng + Σ VAT).
 */

// toFixed(6) loại sai số float (282.6 * 18939 = 5352161.3999...) để .5 làm tròn đúng.
export const roundMoney = (value) =>
  Math.round(Number((Number(value) || 0).toFixed(6)));

const VAT_RATES = ["0", "5", "8", "10"];

export const getLineAmount = (line) =>
  roundMoney(
    Number(line?.original_quantity || line?.quantity || 0) *
      Number(line?.unit_price || 0)
  );

export function calculateImportReceiptTotals(receipt) {
  const inventoryLines = receipt?.inventory_lines || [];

  const totalAmount = inventoryLines.reduce(
    (sum, line) => sum + getLineAmount(line),
    0
  );

  const autoVatSummary = inventoryLines.reduce(
    (acc, line) => {
      const rate = String(Number(line?.vat || line?.vat_rate || 0));
      acc[rate] =
        (acc[rate] || 0) +
        roundMoney(getLineAmount(line) * (Number(rate) / 100));
      return acc;
    },
    { 0: 0, 5: 0, 8: 0, 10: 0 }
  );

  const storedVat = receipt?.vat_amount_summary || {};
  const vatSummary = {};
  VAT_RATES.forEach((rate) => {
    const stored = storedVat[`vat${rate}amount`];
    vatSummary[rate] =
      stored !== null && stored !== undefined
        ? Number(stored || 0)
        : autoVatSummary[rate];
  });

  const totalVat = VAT_RATES.reduce((sum, rate) => sum + vatSummary[rate], 0);

  return {
    totalAmount,
    vatSummary,
    totalVat,
    grandTotal: Math.round(totalAmount + totalVat),
  };
}
