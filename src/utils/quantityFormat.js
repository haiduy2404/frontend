// Một chỗ duy nhất quy định cách hiện và gửi SỐ LƯỢNG ở form xuất kho / điều chuyển.
//
//   2        -> 2,000      (tối thiểu 3 số lẻ)
//   0,001    -> 0,001
//   0,12345  -> 0,12345    (tối đa 5 số lẻ, đúng bằng numeric(15,5) ở backend)
//   0,123456 -> 0,12345    (phần dư bị CẮT, không làm tròn lên)

export const QUANTITY_MIN_DECIMALS = 3;
export const QUANTITY_MAX_DECIMALS = 5;

const SCALE = 10 ** QUANTITY_MAX_DECIMALS;

// Khử sai số dấu phẩy động trước khi cắt: 2.3 * 3 = 6.8999999999999995 phải là
// 6.9, nếu cắt thẳng sẽ ra 6.89999.
const cleanFloat = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Number(number.toPrecision(15)) : 0;
};

// Cắt còn 5 số lẻ. Cắt trên chuỗi vì 0.00007 * 100000 = 6.999999999999999.
export const truncateQuantity = (value) => {
  const number = cleanFloat(value);

  // Dưới 1e-6 String() trả dạng "1e-7"; đằng nào cũng cắt về 0.
  if (Math.abs(number) < 1 / SCALE) return 0;

  const [integerPart, decimalPart = ""] = String(number).split(".");

  return Number(
    `${integerPart}.${decimalPart.slice(0, QUANTITY_MAX_DECIMALS) || "0"}`
  );
};

// Số hệ thống tự tính (số lượng × hệ số): làm tròn nửa lên như to_qty() ở backend
// để số trên màn hình trùng số được lưu.
export const roundQuantity = (value) => {
  const number = cleanFloat(value);
  const rounded = Math.round(cleanFloat(Math.abs(number) * SCALE)) / SCALE;
  return number < 0 && rounded !== 0 ? -rounded : rounded;
};

// Nhận number đã parse, không nhận chuỗi kiểu "1.234,5".
export const formatQuantityVi = (value) =>
  truncateQuantity(value).toLocaleString("vi-VN", {
    minimumFractionDigits: QUANTITY_MIN_DECIMALS,
    maximumFractionDigits: QUANTITY_MAX_DECIMALS,
  });

// Chặn gõ / dán quá 5 số lẻ. Áp cho từng số trong phép tính ("1,234567+2"), và
// không đụng dấu phân cách hàng nghìn vì sau nó luôn chỉ có 3 chữ số.
const EXTRA_DECIMALS = new RegExp(
  `([.,]\\d{${QUANTITY_MAX_DECIMALS}})\\d+`,
  "g"
);

export const limitQuantityInput = (text) =>
  String(text ?? "").replace(EXTRA_DECIMALS, "$1");
