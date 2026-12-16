// Nút "Xuất hết tồn": quy số tồn (đơn vị mặc định) ra đơn vị đang chọn trên dòng.
//
// Số điền vào ô chỉ có 5 số lẻ nên đôi khi quy đổi lại lệch một phần rất nhỏ;
// backend trừ nốt phần đó lúc hoàn thành phiếu (absorb_release_residue).

import { formatQuantityVi, roundQuantity } from "./quantityFormat";

const ratioOf = (stock, unitId) =>
  Number(stock?.conversion_ratios?.[unitId]) || 1;

// otherLines: [{ unitId, quantity }] — các dòng KHÁC cùng mã trên phiếu này.
export const getReleaseAllQuantity = (stock, unitId, otherLines = []) => {
  const used = otherLines.reduce(
    (sum, line) =>
      sum + roundQuantity(line.quantity * ratioOf(stock, line.unitId)),
    0
  );
  const available = roundQuantity(Number(stock?.on_hand || 0) - used);
  const ratio = ratioOf(stock, unitId);

  return {
    available,
    ratio,
    quantity: available > 0 ? roundQuantity(available / ratio) : 0,
  };
};

// Cùng mức với backend: dưới phần này là lệch do quy đổi, không phải hàng thật.
export const isConversionResidue = (quantity, ratio) =>
  Math.abs(quantity * ratio) <=
  Math.max(Math.min(0.001, ratio * 0.0001), ratio * 0.000005);

export const describeReleaseStock = (stock) => {
  const unit = stock.unit_name ? ` ${stock.unit_name}` : "";
  const pending = Number(stock.pending_quantity || 0);
  const codes = stock.pending_release_codes || [];
  const shown = codes.slice(0, 2).join(", ");
  const rest = codes.length > 2 ? ` và ${codes.length - 2} phiếu khác` : "";

  return {
    text: `Tồn ${formatQuantityVi(Number(stock.on_hand))}${unit}`,
    pending:
      pending > 0
        ? `${shown}${rest} đang chờ xuất ${formatQuantityVi(pending)}${unit}`
        : "",
  };
};
