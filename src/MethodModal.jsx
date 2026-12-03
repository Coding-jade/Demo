import { useState } from "react";

export default function MethodModal({
  amountDue,
  selectedCustomer,
  payments,
  onAddPayment,
  onClose,
}) {
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [paymentInput, setPaymentInput] = useState(
    amountDue > 0 ? amountDue.toFixed(2) : "",
  );

  const maxReached = payments.length >= 2;

  const handleOk = () => {
    const amt = parseFloat(paymentInput);
    if (!selectedMethod || isNaN(amt) || amt <= 0) return;
    onAddPayment(selectedMethod, amt);
    const left = Math.max(0, amountDue - amt);
    setSelectedMethod(null);
    setPaymentInput(left > 0 ? left.toFixed(2) : "");
    if (left <= 0.009 || payments.length + 1 >= 2) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="method-modal">
        <div className="method-list">
          {["Cash", "Zaad", "Edahab", "Account"].map((m) => (
            <button
              key={m}
              disabled={(m === "Account" && !selectedCustomer) || maxReached}
              className={
                selectedMethod === m
                  ? "method-option selected"
                  : "method-option"
              }
              onClick={() => setSelectedMethod(m)}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="method-right">
          <div className="amount-label">
            {maxReached
              ? "Max 2 methods reached"
              : selectedMethod
                ? "Amount (" + selectedMethod + ")"
                : "Select a method first"}
          </div>
          <input
            type="number"
            className="amount-input"
            placeholder="Amount"
            disabled={!selectedMethod || maxReached}
            value={paymentInput}
            onChange={(e) => setPaymentInput(e.target.value)}
          />
          <div className="modal-btns">
            <button className="modal-cancel" onClick={onClose}>
              Done
            </button>
            <button
              className="modal-ok"
              disabled={!selectedMethod || maxReached}
              onClick={handleOk}
            >
              Ok
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
