export default function CheckoutSimulationStatusClient() {
  return (
    <section className="commerce-panel auth-panel checkout-status-panel">
      <span className="contract-label">order status</span>
      <h1>Payment is not available</h1>
      <p>Order confirmations will become available after the new secure payment gateway is configured.</p>
      <a className="secondary" href="/checkout">Return to checkout</a>
    </section>
  );
}
