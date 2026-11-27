export function calculateImportReceiptTotals(receipt) {
  const inventoryLines = receipt?.inventory_lines || [];
  const totalAmount = inventoryLines.reduce((sum, line) => {
    const quantity = Number(line?.original_quantity || line?.quantity || 0);
    const unitPrice = Number(line?.unit_price || 0);

    return sum + quantity * unitPrice;
  }, 0);

  const roundMoney = (value) =>
    Math.round((Number(value) || 0) + Number.EPSILON);

  const autoVatSummary = inventoryLines.reduce(
    (summary, line) => {
      const quantity = Number(line?.original_quantity || line?.quantity || 0);
      const unitPrice = Number(line?.unit_price || 0);
      const amount = quantity * unitPrice;
      const rate = String(Number(line?.vat || line?.vat_rate || 0));
      const vat = roundMoney(amount * (Number(rate) / 100));

      summary[rate] = (summary[rate] || 0) + vat;
      return summary;
    },
    { 0: 0, 5: 0, 8: 0, 10: 0 }
  );

  const vatAmountSummary = receipt?.vat_amount_summary || {};
  const vatSummary = {
    0:
      vatAmountSummary.vat0amount !== null &&
      vatAmountSummary.vat0amount !== undefined
        ? Number(vatAmountSummary.vat0amount || 0)
        : autoVatSummary["0"],
    5:
      vatAmountSummary.vat5amount !== null &&
      vatAmountSummary.vat5amount !== undefined
        ? Number(vatAmountSummary.vat5amount || 0)
        : autoVatSummary["5"],
    8:
      vatAmountSummary.vat8amount !== null &&
      vatAmountSummary.vat8amount !== undefined
        ? Number(vatAmountSummary.vat8amount || 0)
        : autoVatSummary["8"],
    10:
      vatAmountSummary.vat10amount !== null &&
      vatAmountSummary.vat10amount !== undefined
        ? Number(vatAmountSummary.vat10amount || 0)
        : autoVatSummary["10"],
  };

  const totalVat =
    vatSummary["0"] +
    vatSummary["5"] +
    vatSummary["8"] +
    vatSummary["10"];

  return {
    totalAmount,
    vatSummary,
    grandTotal: Math.round(totalAmount + totalVat),
  };
}
