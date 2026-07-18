interface InvoiceViewProps {
  invoice: {
    invoiceNumber: string;
    amount: number;
    gstAmount: number;
    totalAmount: number;
    issuedAt: string;
  };
  booking: {
    vendor: { businessName: string; gstNumber: string | null };
    lead: { customerName: string; pickupAddress: string; dropAddress: string | null };
  };
}

export default function InvoiceView({ invoice, booking }: InvoiceViewProps) {
  return (
    <div className="max-w-2xl mx-auto bg-white border rounded-lg p-8 print:border-none">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold">No Fees Booking</h1>
          <p className="text-sm text-gray-500">Packers & Movers Marketplace</p>
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">Invoice #{invoice.invoiceNumber}</p>
          <p className="text-gray-500">{new Date(invoice.issuedAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8 text-sm">
        <div>
          <p className="text-gray-500 mb-1">Billed To</p>
          <p className="font-medium">{booking.lead.customerName}</p>
        </div>
        <div>
          <p className="text-gray-500 mb-1">Service Provider</p>
          <p className="font-medium">{booking.vendor.businessName}</p>
          {booking.vendor.gstNumber && <p className="text-gray-500">GSTIN: {booking.vendor.gstNumber}</p>}
        </div>
      </div>

      <div className="mb-8 text-sm">
        <p className="text-gray-500 mb-1">Service Details</p>
        <p>Pickup: {booking.lead.pickupAddress}</p>
        {booking.lead.dropAddress && <p>Drop: {booking.lead.dropAddress}</p>}
      </div>

      <table className="w-full border-collapse text-sm mb-8">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">Description</th>
            <th className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="py-2">Packers & Movers Service Charge</td>
            <td className="py-2 text-right">₹{invoice.amount.toLocaleString()}</td>
          </tr>
          <tr className="border-b">
            <td className="py-2">GST (18%)</td>
            <td className="py-2 text-right">₹{invoice.gstAmount.toLocaleString()}</td>
          </tr>
          <tr>
            <td className="py-2 font-semibold">Total</td>
            <td className="py-2 text-right font-semibold">₹{invoice.totalAmount.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>

      <p className="text-xs text-gray-400">
        This is a system-generated invoice from No Fees Booking. For queries, contact support.
      </p>
    </div>
  );
}
